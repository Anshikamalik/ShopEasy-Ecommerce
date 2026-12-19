
const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET ||
    "shopeasy-demo-secret-change-before-deployment";

function auth(req, res, next) {

    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    const token = header.split(" ")[1];

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
}

function adminOnly(req, res, next) {

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required."
        });
    }

    next();
}

module.exports = {
    auth,
    adminOnly,
    SECRET
};
