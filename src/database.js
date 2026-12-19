
const Database = require("better-sqlite3");

const db = new Database("shop-easy.db");

db.pragma("foreign_keys = ON");

// Create database tables
db.exec(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'customer'
);

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    image TEXT
);

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    status TEXT DEFAULT 'Placed',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
);
`);

// Insert demo products only when database is empty
const count = db.prepare(
    "SELECT COUNT(*) AS total FROM products"
).get().total;

if (count === 0) {

    const insert = db.prepare(`
        INSERT INTO products
        (name, description, price, category, image)
        VALUES (?, ?, ?, ?, ?)
    `);

    const products = [
        [
            "Wireless Headphones",
            "Premium wireless headphones with clear sound.",
            1499,
            "Electronics",
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"
        ],
        [
            "Smart Watch",
            "Stylish smartwatch for everyday fitness tracking.",
            2299,
            "Electronics",
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"
        ],
        [
            "Classic Backpack",
            "Spacious backpack for college and travel.",
            999,
            "Fashion",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"
        ],
        [
            "Running Shoes",
            "Comfortable lightweight running shoes.",
            1799,
            "Fashion",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
        ],
        [
            "Desk Lamp",
            "Modern LED lamp for your study table.",
            799,
            "Home",
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700"
        ],
        [
            "Coffee Mug",
            "Minimal ceramic coffee mug.",
            399,
            "Home",
            "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700"
        ],
        [
            "Skincare Kit",
            "Daily skincare essentials.",
            1199,
            "Beauty",
            "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=700"
        ],
        [
            "Sunglasses",
            "Classic stylish sunglasses.",
            699,
            "Fashion",
            "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700"
        ]
    ];

    products.forEach(product => insert.run(...product));
}

module.exports = db;
