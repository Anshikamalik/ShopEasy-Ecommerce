
const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const db = new Database(path.join(__dirname, "..", "shop-easy.db"));
db.pragma("foreign_keys = ON");

const schema = fs.readFileSync(
    path.join(__dirname, "..", "schema.sql"),
    "utf8"
);
db.exec(schema);

const categories = ["Electronics", "Fashion", "Home", "Beauty"];

const addCategory = db.prepare(
    "INSERT OR IGNORE INTO categories (name) VALUES (?)"
);

categories.forEach(name => addCategory.run(name));

const products = [
    ["Wireless Headphones", "Premium wireless headphones with clear sound.", 1499, "Electronics", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700", 20],
    ["Smart Watch", "Stylish smartwatch for everyday fitness tracking.", 2299, "Electronics", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700", 15],
    ["Bluetooth Speaker", "Portable speaker with powerful sound.", 1299, "Electronics", "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700", 18],
    ["Wireless Mouse", "Comfortable wireless mouse for work and study.", 599, "Electronics", "https://images.unsplash.com/photo-1527814050087-3793815479db?w=700", 25],
    ["Classic Backpack", "Spacious backpack for college and travel.", 999, "Fashion", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700", 20],
    ["Running Shoes", "Comfortable lightweight running shoes.", 1799, "Fashion", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700", 12],
    ["Sunglasses", "Classic stylish sunglasses.", 699, "Fashion", "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700", 20],
    ["Wrist Watch", "Elegant watch for everyday use.", 1199, "Fashion", "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=700", 10],
    ["Desk Lamp", "Modern LED lamp for your study table.", 799, "Home", "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700", 16],
    ["Coffee Mug", "Minimal ceramic coffee mug.", 399, "Home", "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700", 30],
    ["Table Clock", "Modern clock for your desk.", 549, "Home", "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=700", 12],
    ["Cushion Set", "Soft decorative cushion set.", 899, "Home", "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=700", 14],
    ["Skincare Kit", "Daily skincare essentials.", 1199, "Beauty", "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=700", 15],
    ["Face Cream", "Daily moisturizing face cream.", 499, "Beauty", "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=700", 22],
    ["Makeup Kit", "Everyday makeup essentials kit.", 1499, "Beauty", "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=700", 10]
];

const productCount = db.prepare(
    "SELECT COUNT(*) AS total FROM products"
).get().total;

if (productCount === 0) {
    const insert = db.prepare(`
        INSERT INTO products
        (name, description, price, category_id, image, stock)
        VALUES (?, ?, ?, (SELECT id FROM categories WHERE name = ?), ?, ?)
    `);

    products.forEach(p => insert.run(...p));
}

const admin = db.prepare(
    "SELECT id FROM users WHERE email = ?"
).get("admin@shopeasy.com");

if (!admin) {
    const password = bcrypt.hashSync("Admin@123", 10);
    db.prepare(`
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, 'admin')
    `).run("ShopEasy Admin", "admin@shopeasy.com", password);
}

module.exports = db;
