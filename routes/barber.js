// This route is for registering a new user or barber. It accepts the user's name, email, password, and role (user or barber) and creates a new user in the database. It returns a JWT token upon successful registration.
const express = require('express');
// Create a new router object
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });
// Import the User model

const { createClient } = require('@supabase/supabase-js');
const User = require('../models/User');
const { authRequired, requireRole } = require('../middleware/auth');
// Import the auth middleware
const router = express.Router();

let supabaseClient;

function getSupabaseClient() {
    if (!supabaseClient) {
        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
        if (!supabaseUrl || !supabaseKey) {
            throw new Error('Supabase storage is not configured.');
        }
        supabaseClient = createClient(supabaseUrl, supabaseKey);
    }
    return supabaseClient;
}


router.get('/barbers', async (req, res) => {
    try {
        const { city } = req.query;
        const filter = { role: 'barber' };
        if (city) {
            filter.city = new RegExp(city, 'i');
        }
        const barbers = await User.find(filter).select('-password').sort({ createdAt: -1 });
        res.json(barbers);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/barbers/:id', async (req, res) => {
    try {

        const barber = await User.findOne({ _id: req.params.id, role: 'barber' }).select('-password');
        if (!barber) {
            return res.status(404).json({ message: 'Barber not found' });
        }
        res.json(barber);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post(
    '/barbers/upload',
    authRequired, // User must be authenticated to upload images
    requireRole('barber'),// User must have the 'barber' role to upload images
    upload.array('images', 5),
    async (req, res) => {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'No images uploaded' });
            }

            const bucket = process.env.SUPABASE_BUCKET;
            if (!bucket || !process.env.SUPABASE_URL ||
                !(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY)) {
                return res.status(503).json({ message: 'Image storage is not configured' });
            }
            const supabase = getSupabaseClient();
            const urls = [];
            // Upload each image to Supabase storage

            for (const file of req.files) 
            {
                //Build a unique file path inside the bucket for each image using the user's ID
                //Also a timestamp to avoid overwriting existing files.
                const ext = (file.originalname.split('.').pop() || 'jpg').toLowerCase();
                const fileName = `${req.user.id}/${Date.now()}-${Math.random().
                    toString(36).slice(2)}.${ext}`;
            //Upload raw buffer (file buffer comes from multer memory storage)
                const { error: uploadError } = await supabase.storage
                    .from(bucket)
                    .upload(fileName, file.buffer, {
                        contentType: file.mimetype,
                        upsert: false,
                    });

                if (uploadError) throw uploadError;

                // Get the public URL of the uploaded image
                const { data: urlData} = supabase.storage.from(bucket).getPublicUrl(fileName);

                urls.push(urlData.publicUrl);
            }

            //Append the uploaded image URLs to the barber's portfolio in the database
            const barber = await User.findById(req.user.id);
            if(!barber){
                return res.status(404).json({ message: 'Barber not found' });
            }
            barber.portfolio = [...(barber.portfolio || []), ...urls];
            await barber.save();

            res.json({ urls, portfolio: barber.portfolio || [] });
        }
        catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

//Put api route for updating barber profile
//barbers can update their profile information such as city, price, and description. 


router.put('/barber/profile', authRequired, requireRole('barber'), async (req, res) => {
    try {
        const { city, price, description } = req.body;

        //New Mongoose 9 use returnDocument: 'after' instead of new: true to return the updated document after the update operation
        const barber = await User.findByIdAndUpdate(
            req.user.id,
            { city, price, description },
            {returnDocument: 'after'}
        ).select('-password');
        if (!barber) {
            return res.status(404).json({ message: 'Barber not found' });
        }
        res.json(barber);
    }catch (error) {
        res.status(500).json({ message: error.message });
    }
});
module.exports = router;

