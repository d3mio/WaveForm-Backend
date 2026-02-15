const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');

// Apply auth middleware to all routes in this file
router.use(authMiddleware);

// @route   GET /me
// @desc    Get current user profile
// @access  Private
router.get('/', async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-passwordHash');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            callingName: user.callingName
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching profile' });
    }
});

// @route   PATCH /me
// @desc    Update user profile
// @access  Private
router.patch('/', async (req, res) => {
    try {
        const { fullName, callingName } = req.body;
        const updates = {};

        if (fullName !== undefined) updates.fullName = fullName;
        if (callingName !== undefined) updates.callingName = callingName;

        const user = await User.findByIdAndUpdate(
            req.userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-passwordHash');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            callingName: user.callingName
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating profile' });
    }
});

module.exports = router;
