// server/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");

module.exports = function auth(req, res, next) {
  const hdr = req.headers.authorization || "";
  const token = hdr.startsWith("Bearer ") ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Access denied. No token provided." });

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = decoded; 
    next();
  } catch (e) {
    return res.status(403).json({ message: "Invalid or expired token." });
  }
};
