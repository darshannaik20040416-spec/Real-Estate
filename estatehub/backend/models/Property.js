// Property model
const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 140 },
        price: { type: Number, required: true, min: 0 },
        location: { type: String, required: true, trim: true },
        description: { type: String, default: '', maxlength: 4000 },
        image: { type: String, default: '' }, // primary image URL
        images: { type: [String], default: [] }, // gallery
        type: {
            type: String,
            enum: ['house', 'apartment', 'villa', 'plot', 'commercial'],
            default: 'house',
        },
        listingType: { type: String, enum: ['buy', 'rent'], default: 'buy' },
        bedrooms: { type: Number, default: 0 },
        bathrooms: { type: Number, default: 0 },
        area: { type: Number, default: 0 }, // sq ft
        amenities: { type: [String], default: [] },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);