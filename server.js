
const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./src/database");
const { auth, adminOnly, SECRET } = require("./src/middleware");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// API health check
app.get("/api/health", (req, res) => {
    res.json({
        message: "ShopEasy API is running successfully!"
    });
});

// GET ALL PRODUCTS + SEARCH + CATEGORY FILTER
app.get("/api/products", (req, res) => {

    const { search = "", category = "" } = req.query;

    let sql = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (search) {
        sql += " AND (name LIKE ? OR description LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
    }

    if (category && category !== "All") {
        sql += " AND category = ?";
        params.push(category);
    }

    sql += " ORDER BY id DESC";

    const products = db.prepare(sql).all(...params);

    res.json(products);
});

// GET SINGLE PRODUCT
app.get("/api/products/:id", (req, res) => {

    const product = db.prepare(
        "SELECT * FROM products WHERE id = ?"
    ).get(req.params.id);

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// USER REGISTRATION
app.post("/api/auth/register", (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 6) {
        return res.status(400).json({
            message: "Enter name, email and password of at least 6 characters."
        });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existing = db.prepare(
        "SELECT id FROM users WHERE email = ?"
    ).get(cleanEmail);

    if (existing) {
        return res.status(409).json({
            message: "Email already registered."
        });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const result = db.prepare(`
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
    `).run(name.trim(), cleanEmail, hashedPassword);

    const user = {
        id: result.lastInsertRowid,
        name: name.trim(),
        email: cleanEmail,
        role: "customer"
    };

    const token = jwt.sign(user, SECRET, {
        expiresIn: "2d"
    });

    res.status(201).json({
        message: "Registration successful!",
        user,
        token
    });
});

// USER LOGIN
app.post("/api/auth/login", (req, res) => {

    const { email, password } = req.body;

    const user = db.prepare(
        "SELECT * FROM users WHERE email = ?"
    ).get((email || "").trim().toLowerCase());

    if (!user || !bcrypt.compareSync(password || "", user.password)) {
        return res.status(401).json({
            message: "Invalid email or password."
        });
    }

    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    const token = jwt.sign(safeUser, SECRET, {
        expiresIn: "2d"
    });

    res.json({
        message: "Login successful!",
        user: safeUser,
        token
    });
});

// PLACE ORDER
app.post("/api/orders", auth, (req, res) => {

    const { items, address, phone } = req.body;

    if (!Array.isArray(items) || items.length === 0 ||
        !address || !phone) {
        return res.status(400).json({
            message: "Cart, address and phone are required."
        });
    }

    try {

        const createOrder = db.transaction(() => {

            let total = 0;
            const checkedItems = [];

            for (const item of items) {

                const product = db.prepare(
                    "SELECT * FROM products WHERE id = ?"
                ).get(Number(item.productId));

                const quantity = Number(item.quantity);

                if (!product || !Number.isInteger(quantity) ||
                    quantity < 1) {
                    throw new Error("Invalid product or quantity.");
                }

                total += product.price * quantity;

                checkedItems.push({
                    product,
                    quantity
                });
            }

            const order = db.prepare(`
                INSERT INTO orders
                (user_id, total, address, phone)
                VALUES (?, ?, ?, ?)
            `).run(req.user.id, total, address, phone);

            const insertItem = db.prepare(`
                INSERT INTO order_items
                (order_id, product_id, product_name, price, quantity)
                VALUES (?, ?, ?, ?, ?)
            `);

            checkedItems.forEach(({ product, quantity }) => {
                insertItem.run(
                    order.lastInsertRowid,
                    product.id,
                    product.name,
                    product.price,
                    quantity
                );
            });

            return {
                orderId: order.lastInsertRowid,
                total
            };
        });

        const result = createOrder();

        res.status(201).json({
            message: "Order placed successfully!",
            ...result,
            payment: "Cash on Delivery"
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
});

// USER ORDER HISTORY
app.get("/api/orders/my", auth, (req, res) => {

    const orders = db.prepare(`
        SELECT * FROM orders
        WHERE user_id = ?
        ORDER BY id DESC
    `).all(req.user.id);

    const getItems = db.prepare(`
        SELECT * FROM order_items WHERE order_id = ?
    `);

    const result = orders.map(order => ({
        ...order,
        items: getItems.all(order.id)
    }));

    res.json(result);
});

// ADMIN ADD PRODUCT
app.post("/api/admin/products", auth, adminOnly, (req, res) => {

    const { name, description, price, category, image } = req.body;

    if (!name || !description || !Number.isFinite(Number(price)) ||
        Number(price) <= 0 || !category) {
        return res.status(400).json({
            message: "Complete product details are required."
        });
    }

    const result = db.prepare(`
        INSERT INTO products
        (name, description, price, category, image)
        VALUES (?, ?, ?, ?, ?)
    `).run(name, description, Number(price), category, image || "");

    res.status(201).json({
        message: "Product added successfully!",
        productId: result.lastInsertRowid
    });
});

// ADMIN VIEW ALL ORDERS
app.get("/api/admin/orders", auth, adminOnly, (req, res) => {

    const orders = db.prepare(`
        SELECT orders.*, users.name AS customer,
        users.email
        FROM orders
        JOIN users ON users.id = orders.user_id
        ORDER BY orders.id DESC
    `).all();

    res.json(orders);
});

// FRONTEND FALLBACK
app.use((req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`ShopEasy running at http://localhost:${PORT}`);
});
