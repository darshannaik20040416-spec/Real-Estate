// Optional seed script — run with: node scripts/seed.js
// Populates the DB with a sample seller and a few properties.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Property = require('../models/Property');

const SAMPLE = [
    {
        title: 'Modern Lakeside Villa',
        price: 1250000,
        location: 'Austin, TX',
        type: 'villa', listingType: 'buy',
        bedrooms: 4, bathrooms: 3, area: 3200,
        image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200',
        images: [
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200',
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200',
        ],
        description: 'A breathtaking lakeside villa with floor-to-ceiling windows, private dock, and a chef-grade kitchen.',
        amenities: ['Pool', 'Lake access', 'Smart home', 'Garage', 'Garden'],
    },
    {
        title: 'Downtown Loft Apartment',
        price: 2800,
        location: 'New York, NY',
        type: 'apartment', listingType: 'rent',
        bedrooms: 2, bathrooms: 2, area: 1100,
        image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200',
        description: 'Stylish loft in the heart of Manhattan with exposed brick walls and skyline views.',
        amenities: ['Gym', 'Concierge', 'Rooftop', 'Elevator'],
    },
    {
        title: 'Cozy Suburban Family Home',
        price: 480000,
        location: 'Seattle, WA',
        type: 'house', listingType: 'buy',
        bedrooms: 3, bathrooms: 2, area: 1850,
        image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200',
        description: 'A charming family home in a quiet neighborhood, walking distance to parks and schools.',
        amenities: ['Backyard', 'Garage', 'Fireplace'],
    },
    {
        title: 'Beachfront Penthouse',
        price: 5400,
        location: 'Miami, FL',
        type: 'apartment', listingType: 'rent',
        bedrooms: 3, bathrooms: 3, area: 2200,
        image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200',
        description: 'Panoramic ocean views from this luxury penthouse with infinity pool access.',
        amenities: ['Pool', 'Beach access', 'Gym', 'Spa'],
    },
];

(async () => {
    await connectDB();
    let seller = await User.findOne({ email: 'demo@estatehub.com' });
    if (!seller) {
        seller = await User.create({
            name: 'Demo Seller',
            email: 'demo@estatehub.com',
            password: 'demo1234',
            role: 'seller',
        });
        console.log('Created demo seller (demo@estatehub.com / demo1234)');
    }

    await Property.deleteMany({ userId: seller._id });
    await Property.insertMany(SAMPLE.map((p) => ({ ...p, userId: seller._id })));
    console.log(`✅ Seeded ${SAMPLE.length} properties`);
    await mongoose.connection.close();
})();