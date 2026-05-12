// Cloudinary image upload route
const router = require('express').Router();
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { protect } = require('../middleware/auth');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_IMAGES = 10;

// Memory storage — we stream the buffer to Cloudinary
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB per file
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files allowed'));
        cb(null, true);
    },
});

function uploadBufferToCloudinary(buffer, folder = 'estatehub') {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(buffer);
    });
}

function ensureCloudinary(res) {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
        res.status(500).json({ message: 'Cloudinary is not configured on the server' });
        return false;
    }
    return true;
}

// POST /api/upload  (form-data: image=<file>)  — auth required (single)
router.post('/', protect, upload.single('image'), async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No image file provided (field name: image)' });
        if (!ensureCloudinary(res)) return;
        const result = await uploadBufferToCloudinary(req.file.buffer);
        res.json({ url: result.secure_url, publicId: result.public_id });
    } catch (err) {
        next(err);
    }
});

// POST /api/upload/multiple  (form-data: images=<file>[]) — up to 10
router.post(
    '/multiple',
    protect,
    upload.array('images', MAX_IMAGES),
    async (req, res, next) => {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'No image files provided (field name: images)' });
            }
            if (req.files.length > MAX_IMAGES) {
                return res.status(400).json({ message: `Maximum ${MAX_IMAGES} images allowed` });
            }
            if (!ensureCloudinary(res)) return;
            const results = await Promise.all(
                req.files.map((f) => uploadBufferToCloudinary(f.buffer))
            );
            res.json({
                images: results.map((r) => ({ url: r.secure_url, publicId: r.public_id })),
            });
        } catch (err) {
            next(err);
        }
    }
);

module.exports = router;