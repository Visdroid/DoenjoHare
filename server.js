//Entry point which loads the environment variables from the .env file and starts the server.
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const barberRoutes = require('./routes/barber');
const bookingRoutes = require('./routes/booking');

const app = express();

//This below allows the REACT frontend to make requests to the backend API without being blocked by the browser's same-origin policy. 
// It allows requests from any origin, which is useful for development and testing purposes. 
// In production, you may want to restrict the allowed origins to only your frontend domain for security reasons.

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.json({ ok: true, server: 'barber-api' }));

//Routes
app.use('/api/auth', authRoutes);
app.use('/api', barberRoutes);
app.use('/api/bookings', bookingRoutes);
//Error handling middleware to catch any unhandled errors and return a 500 status code with the error message.
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        message: err.message || 'Server error'

    });
    const PORT = process.env.PORT || 5000;
    mongoose
        .connect(process.env.MONGO_URI)
        .then(() => {
            console.log('MongoDB connected');
            app.apply.listen(PORT, () => console.log(`Server running on http://localhost: ${PORT}`));
        }).catch((err) => {
            console.error('MongoDB connection error:', err.message);
            process.exit(1);
        });
});
