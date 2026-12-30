const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        // This is the user schema for both the user and the barber.
        // The user can book a barber and the barber can accept or reject the booking
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ['user', 'barber'], default: 'user' },

        // This is fields which are only for the barber role
        city: { type: String, trim: true },
        price: { type: Number, min: 0 },
        description: { type: String, },
        portfolio: [{ type: String}] //This is the superbase varible for storage of images for the barber's portfolio
    },
    { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);