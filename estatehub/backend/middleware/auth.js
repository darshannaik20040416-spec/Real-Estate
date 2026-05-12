// JWT auth + role-based access middleware
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
    try {
        const header = req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : null;
        if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) return res.status(401).json({ message: 'User not found' });

        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token invalid or expired' });
    }
}

// Restrict to one or more roles, e.g. requireRole('seller')
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ message: 'Not authorized' });
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: `Forbidden: ${roles.join('/')} only` });
        }
        next();
    };
}

module.exports = { protect, requireRole };