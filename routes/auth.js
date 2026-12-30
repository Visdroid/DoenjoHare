//Auth routes to register and login users
//This returns a JWT token to the user upon successful login that the frontyend stores on protected requests to the backend. The backend then verifies the JWT token and allows access to protected routes if the token is valid.

// This route is for registering a new user or barber. It accepts the user's name, email, password, and role (user or barber) and creates a new user in the database. It returns a JWT token upon successful registration.
const express = require('express');
// Create a new router object
const bcrypt = require('bcryptjs');
// Import the User model
const jwt = require('jsonwebtoken');
const User = require('../models/User');
// Import the auth middleware
const router = express.Router();

//function to sign a JWT token for the user
// This function signs a JWT token for the user with their id and role as payload. The token expires in 7 days.
function signToken(user)
{
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '7d',

    });
}

// Post api route for user registration
router.post('/register', async (req, res) => {

    try {
        const { name, email, password, role, city, description } = req.body;
        //Validate that the user has provided all required fields
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide name, email and password' });
        }
        //Prevent duplicate email registration by checking if the email already exists in the database
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ message: 'Email already in use' });
        }
        //Hash the password before starting it
        // Use bcrypt to hash the password before saving it to the database
        const hashed = await bcrypt.hash(password, 10);
        const isBarber = role === 'barber';
        const user = new User({
            name,
            email: email.toLowerCase(),
            password: hashed,
            role: isBarber ? 'barber' : 'user',
            city: isBarber ? city : undefined,
            description: isBarber ? description : undefined,
        });
        await user.save();

        const token = signToken(user);
        res.status(201).json({
            token, user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }

});

// Post api route for user login
router.post('/login', async (req, res) => {

    try {
        const { email, password } = req.body;

        //Validate that the user has provided all required fields
        //Find user by email and check if the user exists in the database.
        //  If the user does not exist, return a 404 error.
        //  If the user exists, compare the provided password with the hashed password stored in the database using bcrypt.
        //  If the passwords match, sign a JWT token for the user and return it along with the user's id, name, email, and role. 
        // If the passwords do not match, return a 400 error indicating invalid credentials.
        const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
        if (!user) {
            return res.status(404).json({ message: 'User not Found' });
        }


        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const token = signToken(user);
        res.status(201).json({
            token, user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;