
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
require("dotenv").config();

const db = require("./src/database");
const {
    authMiddleware,
    adminMiddleware,
    JWT_SECRET
} = require("./src/middleware");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const createToken = user => jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
);

// Health check
app.get("/api", (req, res) => {
    res.json({ message: "Welcome to ShopEasy API!" });
});

// AUTH: Register
app.post("/api/auth/register", (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must contain at least 6 characters." });
        }

        const existing = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email.toLowerCase());

        if (existing) {
            return res.status(409).json({ message: "Email already registered." });
        }

        const hashed = bcrypt.hashSync(password, 10);
        const result = db.prepare(`
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `).run(name.trim(), email.toLowerCase().trim(), hashed);

        const user = db.prepare(
            "SELECT id, name, email, role FROM users WHERE id = ?"
        ).get(result.lastInsertRowid);

        res.status(201).json({
            message: "Registration successful.",
            token: createToken(user),
            user
        });
    } catch (error) {
        res.status(500).json({ message: "Registration failed." });
    }
});

// AUTH: Login
app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    const user = db.prepare(
        "SELECT * FROM users WHERE email = ?"
    ).get(email.toLowerCase().trim());

    if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ message: "Invalid email or password." });
    }

    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    res.json({
        message: "Login successful.",
        token: createToken(safeUser),
        user: safeUser
    });
});

// AUTH: Current user
app.get("/api/auth/me", authMiddleware, (req, res) => {
    const user = db.prepare(
        "SELECT id, name, email, role FROM users WHERE id = ?"
    ).get(req.user.id);

    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
});

// CATEGORIES
app.get("/api/categories", (req, res) => {
    const categories = db.prepare(
        "SELECT * FROM categories ORDER BY name"
    ).all();
    res.json(categories);
});

app.post("/api/categories", authMiddleware, adminMiddleware, (req, res) => {
    const { name } = req.body;
    if (!name || !name.trim()) {
        return res.status(400).json({ message: "Category name is required." });
    }

    try {
        const result = db.prepare(
            "INSERT INTO categories (name) VALUES (?)"
        ).run(name.trim());

        res.status(201).json({
            message: "Category added.",
            id: result.lastInsertRowid
        });
    } catch {
        res.status(409).json({ message: "Category already exists." });
    }
});

app.delete("/api/categories/:id", authMiddleware, adminMiddleware, (req, res) => {
    const used = db.prepare(
        "SELECT id FROM products WHERE category_id = ?"
    ).get(req.params.id);

    if (used) {
        return res.status(400).json({
            message: "Move or delete products in this category first."
        });
    }

    db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
    res.json({ message: "Category deleted." });
});

// PRODUCTS: List, search, filter
app.get("/api/products", (req, res) => {
    const { search = "", category = "" } = req.query;

    let sql = `
        SELECT p.*, c.name AS category
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE 1 = 1
    `;
    const params = [];

    if (search) {
        sql += " AND (p.name LIKE ? OR p.description LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
        sql += " AND c.id = ?";
        params.push(Number(category));
    }

    sql += " ORDER BY p.id DESC";
    res.json(db.prepare(sql).all(...params));
});

// PRODUCT DETAILS
app.get("/api/products/:id", (req, res) => {
    const product = db.prepare(`
        SELECT p.*, c.name AS category
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.id = ?
    `).get(req.params.id);

    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
});

// ADMIN: Add product
app.post("/api/products", authMiddleware, adminMiddleware, (req, res) => {
    const { name, description, price, category_id, image, stock } = req.body;

    if (!name || !description || Number(price) <= 0 || !category_id) {
        return res.status(400).json({ message: "Enter valid product details." });
    }

    const result = db.prepare(`
        INSERT INTO products
        (name, description, price, category_id, image, stock)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        name,
        description,
        Number(price),
        Number(category_id),
        image || "",
        Math.max(0, Number(stock ?? 10))
    );

    res.status(201).json({
        message: "Product added.",
        id: result.lastInsertRowid
    });
});

// ADMIN: Update product
app.put("/api/products/:id", authMiddleware, adminMiddleware, (req, res) => {
    const { name, description, price, category_id, image, stock } = req.body;

    const result = db.prepare(`
        UPDATE products
        SET name = ?, description = ?, price = ?,
            category_id = ?, image = ?, stock = ?
        WHERE id = ?
    `).run(
        name,
        description,
        Number(price),
        Number(category_id),
        image || "",
        Math.max(0, Number(stock)),
        req.params.id
    );

    if (!result.changes) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product updated." });
});

// ADMIN: Delete product
app.delete("/api/products/:id", authMiddleware, adminMiddleware, (req, res) => {
    const product = db.prepare(
        "SELECT id FROM products WHERE id = ?"
    ).get(req.params.id);

    if (!product) return res.status(404).json({ message: "Product not found." });

    const remove = db.transaction(() => {
        db.prepare("DELETE FROM cart_items WHERE product_id = ?").run(req.params.id);
        db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    });
    remove();

    res.json({ message: "Product deleted." });
});

// CART: Get items
app.get("/api/cart", authMiddleware, (req, res) => {
    const items = db.prepare(`
        SELECT ci.id, ci.quantity, p.id AS product_id,
               p.name, p.price, p.image, p.stock,
               (p.price * ci.quantity) AS subtotal
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        WHERE ci.user_id = ?
    `).all(req.user.id);

    res.json({
        items,
        total: items.reduce((sum, item) => sum + item.subtotal, 0)
    });
});

// CART: Add item
app.post("/api/cart", authMiddleware, (req, res) => {
    const { product_id, quantity = 1 } = req.body;
    const qty = Number(quantity);

    const product = db.prepare(
        "SELECT id, stock FROM products WHERE id = ?"
    ).get(product_id);

    if (!product) return res.status(404).json({ message: "Product not found." });
    if (!Number.isInteger(qty) || qty < 1 || qty > product.stock) {
        return res.status(400).json({ message: "Requested quantity is not available." });
    }

    const existing = db.prepare(`
        SELECT quantity FROM cart_items
        WHERE user_id = ? AND product_id = ?
    `).get(req.user.id, product_id);

    if (existing && existing.quantity + qty > product.stock) {
        return res.status(400).json({ message: "Not enough stock available." });
    }

    db.prepare(`
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES (?, ?, ?)
        ON CONFLICT(user_id, product_id)
        DO UPDATE SET quantity = quantity + excluded.quantity
    `).run(req.user.id, product_id, qty);

    res.json({ message: "Product added to cart." });
});

// CART: Update quantity
app.put("/api/cart/:productId", authMiddleware, (req, res) => {
    const quantity = Number(req.body.quantity);

    const product = db.prepare(
        "SELECT stock FROM products WHERE id = ?"
    ).get(req.params.productId);

    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
        return res.status(400).json({ message: "Invalid quantity or insufficient stock." });
    }

    const result = db.prepare(`
        UPDATE cart_items SET quantity = ?
        WHERE user_id = ? AND product_id = ?
    `).run(quantity, req.user.id, req.params.productId);

    if (!result.changes) return res.status(404).json({ message: "Cart item not found." });
    res.json({ message: "Cart updated." });
});

// CART: Remove item
app.delete("/api/cart/:productId", authMiddleware, (req, res) => {
    db.prepare(`
        DELETE FROM cart_items
        WHERE user_id = ? AND product_id = ?
    `).run(req.user.id, req.params.productId);

    res.json({ message: "Item removed from cart." });
});

// ORDERS: Checkout with Cash on Delivery
const checkout = db.transaction((userId, data) => {
    const items = db.prepare(`
        SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        WHERE ci.user_id = ?
    `).all(userId);

    if (!items.length) throw new Error("Your cart is empty.");

    for (const item of items) {
        if (item.quantity > item.stock) {
            throw new Error(`Insufficient stock for ${item.name}.`);
        }
    }

    const total = items.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const orderResult = db.prepare(`
        INSERT INTO orders
        (user_id, total, full_name, phone, address, city, pincode, payment_method)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery')
    `).run(
        userId, total, data.full_name, data.phone,
        data.address, data.city, data.pincode
    );

    const orderId = orderResult.lastInsertRowid;

    const addItem = db.prepare(`
        INSERT INTO order_items
        (order_id, product_id, product_name, price, quantity)
        VALUES (?, ?, ?, ?, ?)
    `);

    const reduceStock = db.prepare(
        "UPDATE products SET stock = stock - ? WHERE id = ?"
    );

    for (const item of items) {
        addItem.run(orderId, item.product_id, item.name, item.price, item.quantity);
        reduceStock.run(item.quantity, item.product_id);
    }

    db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(userId);

    return { orderId, total };
});

app.post("/api/orders", authMiddleware, (req, res) => {
    const { full_name, phone, address, city, pincode } = req.body;

    if (!full_name || !phone || !address || !city || !pincode) {
        return res.status(400).json({ message: "Please complete all shipping details." });
    }

    if (!/^[0-9]{10}$/.test(String(phone))) {
        return res.status(400).json({ message: "Enter a valid 10-digit phone number." });
    }

    if (!/^[0-9]{6}$/.test(String(pincode))) {
        return res.status(400).json({ message: "Enter a valid 6-digit PIN code." });
    }

    try {
        const order = checkout(req.user.id, {
            full_name, phone, address, city, pincode
        });
        res.status(201).json({
            message: "Order placed successfully.",
            payment_method: "Cash on Delivery",
            ...order
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// CUSTOMER: My orders
app.get("/api/orders", authMiddleware, (req, res) => {
    const orders = db.prepare(`
        SELECT * FROM orders WHERE user_id = ?
        ORDER BY created_at DESC
    `).all(req.user.id);

    res.json(orders);
});

// CUSTOMER: Order detail
app.get("/api/orders/:id", authMiddleware, (req, res) => {
    const order = db.prepare(`
        SELECT * FROM orders WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.id);

    if (!order) return res.status(404).json({ message: "Order not found." });

    const items = db.prepare(
        "SELECT * FROM order_items WHERE order_id = ?"
    ).all(order.id);

    res.json({ ...order, items });
});

// ADMIN: All orders
app.get("/api/admin/orders", authMiddleware, adminMiddleware, (req, res) => {
    const orders = db.prepare(`
        SELECT o.*, u.name AS customer_name, u.email
        FROM orders o
        JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC
    `).all();

    res.json(orders);
});

// ADMIN: Update order status
app.patch("/api/admin/orders/:id/status", authMiddleware, adminMiddleware, (req, res) => {
    const allowed = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];
    const { status } = req.body;

    if (!allowed.includes(status)) {
        return res.status(400).json({ message: "Invalid order status." });
    }

    const result = db.prepare(
        "UPDATE orders SET status = ? WHERE id = ?"
    ).run(status, req.params.id);

    if (!result.changes) return res.status(404).json({ message: "Order not found." });
    res.json({ message: "Order status updated." });
});

// ADMIN: Dashboard stats
app.get("/api/admin/stats", authMiddleware, adminMiddleware, (req, res) => {
    const users = db.prepare("SELECT COUNT(*) AS total FROM users WHERE role = 'customer'").get().total;
    const products = db.prepare("SELECT COUNT(*) AS total FROM products").get().total;
    const orders = db.prepare("SELECT COUNT(*) AS total FROM orders").get().total;
    const revenue = db.prepare("SELECT COALESCE(SUM(total), 0) AS total FROM orders WHERE status != 'Cancelled'").get().total;

    res.json({ users, products, orders, revenue });
});

// Serve frontend
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log(`ShopEasy running at http://localhost:${PORT}`);
});
