// middleware/auth.js
// Middleware for authentication and role-based access control
// This middleware checks if the user is authenticated and has the required role to access certain routes.

// The authRequired function checks if the user is authenticated by verifying the JWT token in the request headers
const jwt = require('jsonwebtoken');
// Function to check if the user is authenticated
function authRequired(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        // Verify the token and extract the payload
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {id: payload.id, role: payload.role}
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Access denied. Invalid/Expired token.' });
    }
}
// Function to check if the user has the required role
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
        }

        next();
    };
}

module.exports = { authRequired, requireRole };