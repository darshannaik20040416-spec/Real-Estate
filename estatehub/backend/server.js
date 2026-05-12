// EstateHub backend entry point
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// --- CORS ---
// Allow comma-separated origins via CLIENT_ORIGIN, plus any localhost port by default
const allowList = (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

app.use(
    cors({
        origin(origin, cb) {
            // allow same-origin / curl / Postman (no Origin header)
            if (!origin) return cb(null, true);
            // allow any localhost / 127.0.0.1 port in development
            if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
            if (allowList.length === 0 || allowList.includes(origin)) return cb(null, true);
            return cb(new Error(`CORS blocked for origin: ${origin}`));
        },
        credentials: true,
    })
);

app.use(express.json({ limit: '10mb' }));

// --- Health check ---
app.get('/', (_req, res) => res.json({ ok: true, service: 'EstateHub API' }));

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/upload', uploadRoutes);

// --- 404 ---
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// --- Centralized error handler ---
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => console.log(`✅ EstateHub API running on http://localhost:${PORT}`));
    })
    .catch((err) => {
        console.error('❌ Failed to connect to MongoDB:', err.message);
        process.exit(1);
    });