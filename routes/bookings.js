//Booking routes: Client can book a barber and the barber can accept or reject the booking. 
// The booking will have a status of pending, accepted, completed or cancelled.
const express = require('express');
const Booking = require('../models/Booking');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

// Post api route for creating a booking for client only
router.post('/', authRequired, requireRole('user'), async (req, res) => {
    try {
        const { barberId, location, date, notes } = req.body;
        if (!barberId || !location || !date) {
            return res.status(400).json({ message: 'barberId, location and date are required' });
        }
        const booking = new Booking({
            userId: req.user.id,
            barberId,
            location,
            date,
            notes,
        });
        await booking.save();
        res.status(201).json(booking);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get /api/bookings/mine is the Clients own booking
router.get('/mine', authRequired, async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.id })
        .populate('barberId', 'name city price')
        .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//Get /api/bookings/barber is the Barbers incoming bookings
router.get('/barber', authRequired, requireRole('barber'), async (req, res) => {
    try {
        const bookings = await Booking.find({ barberId: req.user.id })
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
        res.json(bookings);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//PUT /api/bookings/:id/status is the Barbers ability to accept or reject a booking
router.put('/:id/status', authRequired, requireRole('barber'), async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);
        if (booking.barberId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied, Not Your booking' });
        }
        booking.status = status;
        await booking.save();
        res.json(booking);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
module.exports = router;