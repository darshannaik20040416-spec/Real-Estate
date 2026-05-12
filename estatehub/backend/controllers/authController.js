// Auth controller — register, login, me
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(user) {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
}

exports.register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) return res.status(409).json({ message: 'Email already registered' });

        const user = await User.create({
            name,
            email,
            password,
            role: role === 'seller' ? 'seller' : 'buyer',
        });

        const token = signToken(user);
        res.status(201).json({ user, token });
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const ok = await user.matchPassword(password);
        if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

        const token = signToken(user);
        res.json({ user, token });
    } catch (err) {
        next(err);
    }
};

exports.me = async (req, res) => {
    res.json({ user: req.user });
};