// Property controller
const Property = require('../models/Property');

// GET /api/properties — public, with filters
exports.list = async (req, res, next) => {
    try {
        const { q, type, listingType, minPrice, maxPrice, location } = req.query;
        const filter = {};
        if (type) filter.type = type;
        if (listingType) filter.listingType = listingType;
        if (location) filter.location = { $regex: location, $options: 'i' };
        if (q) filter.title = { $regex: q, $options: 'i' };
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }
        const items = await Property.find(filter).sort({ createdAt: -1 }).populate('userId', 'name email');
        res.json(items);
    } catch (err) {
        next(err);
    }
};

// GET /api/properties/:id
exports.getOne = async (req, res, next) => {
    try {
        const item = await Property.findById(req.params.id).populate('userId', 'name email');
        if (!item) return res.status(404).json({ message: 'Property not found' });
        res.json(item);
    } catch (err) {
        next(err);
    }
};

// POST /api/properties — seller only
exports.create = async (req, res, next) => {
    try {
        const payload = { ...req.body, userId: req.user._id };
        if (payload.image && (!payload.images || payload.images.length === 0)) {
            payload.images = [payload.image];
        }
        if (!payload.image && payload.images && payload.images.length) {
            payload.image = payload.images[0];
        }
        const created = await Property.create(payload);
        res.status(201).json(created);
    } catch (err) {
        next(err);
    }
};

// DELETE /api/properties/:id — owner only
exports.remove = async (req, res, next) => {
    try {
        const item = await Property.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Property not found' });
        if (item.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not allowed to delete this property' });
        }
        await item.deleteOne();
        res.json({ message: 'Property deleted' });
    } catch (err) {
        next(err);
    }
};

// GET /api/properties/mine/list — seller only
exports.mine = async (req, res, next) => {
    try {
        const items = await Property.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(items);
    } catch (err) {
        next(err);
    }
};