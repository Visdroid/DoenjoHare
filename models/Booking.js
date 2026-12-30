const mongoose = require("mongoose");

// This is the Bookings for both the user and the barber. 
// The user can book a barber and the barber can accept or reject the booking. 
// The booking will have a status of pending, accepted, completed or cancelled.

const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    barberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    notes: { type: String },

    // This is the status of the booking. It can be pending, accepted, completed or cancelled.
    status: {
        type: String,
        enum: ['pending', 'accepted', 'completed', 'cancelled'],
        default: 'pending',
    },

}, { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);