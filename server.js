//Entry point which loads the environment variables from the .env file and starts the server.
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const barberRoutes = require('./routes/barber');
const bookingRoutes = require('./routes/bookings');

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

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        message: err.message || 'Server error',
    });
});

async function startServer() {
    const mongoUri = process.env.MONGO_URI || process.env.Mongo_URI;
    if (!mongoUri) {
        throw new Error('Set MONGO_URI in your environment before starting the server.');
    }
    if (!process.env.JWT_SECRET) {
        throw new Error('Set JWT_SECRET in your environment before starting the server.');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');

    const port = Number(process.env.PORT) || 5000;
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
}

startServer().catch((error) => {
    console.error('Server startup failed:', error.message);
    process.exitCode = 1;
});
