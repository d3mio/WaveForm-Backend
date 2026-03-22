const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to generate JWT
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET || 'your_jwt_secret_key', {
        expiresIn: '7d'
    });
};

// @route   POST /auth/signup
// @desc    Register new user
// @access  Public
router.post('/signup', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // Validation
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: 'Please enter all fields' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Check for existing user
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user
        const newUser = new User({
            fullName,
            email,
            passwordHash,
            callingName: null
        });

        const savedUser = await newUser.save();

        // Create token
        const token = generateToken(savedUser._id);

        res.status(201).json({
            token,
            user: {
                id: savedUser._id,
                fullName: savedUser.fullName,
                email: savedUser.email,
                callingName: savedUser.callingName
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during signup' });
    }
});

// @route   POST /auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Please enter all fields' });
        }

        // Check for user
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Create token
        const token = generateToken(user._id);

        res.json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                callingName: user.callingName
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during login' });
    }
});

const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @route   POST /auth/google-login
// @desc    Authenticate with Google
// @access  Public
router.post('/google-login', async (req, res) => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({ message: 'Google ID Token is required' });
        }

        let payload;
        try {
            // In a real environment, you'd use GOOGLE_CLIENT_ID from env
            const ticket = await client.verifyIdToken({
                idToken,
                audience: [
                    '539813770602-g7n36fvogsn56psg7ind6bk7emop88vk.apps.googleusercontent.com', // Expo Client ID
                    '539813770602-jshpf1ltm88rqgpm02maevptdrp6mgpv.apps.googleusercontent.com', // Android Client ID
                    '539813770602-63k78eqscqi1r3e24rbb2fvsm2j4e4j8.apps.googleusercontent.com', // iOS Client ID
                ]
            });
            payload = ticket.getPayload();
        } catch (verifyError) {
            console.error("Token verification failed", verifyError);
            // Fallback for development if token is "mock"
            if (idToken === 'mock-google-token') {
                payload = {
                    sub: 'mock-google-id',
                    email: 'google-user@example.com',
                    name: 'Google User',
                    picture: 'https://via.placeholder.com/150'
                };
            } else {
                return res.status(401).json({ message: 'Invalid Google Token' });
            }
        }

        const { sub: googleId, email, name: fullName, picture: profilePicture } = payload;

        let user = await User.findOne({ 
            $or: [
                { googleId },
                { email: email.toLowerCase() }
            ] 
        });

        if (user) {
            // Update googleId if not present (linked via email)
            if (!user.googleId) {
                user.googleId = googleId;
                await user.save();
            }
        } else {
            // Create new user
            user = new User({
                fullName,
                email,
                googleId,
                profilePicture,
                callingName: null
            });
            await user.save();
        }

        const token = generateToken(user._id);

        res.json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                callingName: user.callingName,
                profilePicture: user.profilePicture
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during Google login' });
    }
});

module.exports = router;
