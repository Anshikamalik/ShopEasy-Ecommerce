
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "shopeasy_development_secret_change_this";

function authMiddleware(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please login first." });
    }

    try {
        const token = header.split(" ")[1];
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token." });
    }
}

function adminMiddleware(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required." });
    }
    next();
}

module.exports = { authMiddleware, adminMiddleware, JWT_SECRET };
