const jwt = require("jsonwebtoken");
const pool = require("../config/db");

exports.authenticate = async (req, res, next) => {
    try {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : null;
        if (!token) return res.status(401).json({ success: false, message: "Authentication token is required" });

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await pool.query("SELECT id, name, email, role, status FROM users WHERE id = ? LIMIT 1", [payload.id]);
        const user = rows[0];
        if (!user || user.status !== "active") return res.status(401).json({ success: false, message: "Authentication is no longer valid" });
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid or expired authentication token" });
    }
};

exports.authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, message: "You do not have permission to access this resource" });
    next();
};
