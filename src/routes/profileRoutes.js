const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const userController = require('../controllers/userController');

// Apply auth middleware to all routes in this file
router.use(authMiddleware);

// @route   GET /me
// @desc    Get current user profile
// @access  Private
router.get('/', userController.getProfile);

// @route   PATCH /me
// @desc    Update user profile details
// @access  Private
router.patch('/', userController.updateProfile);

// @route   PATCH /me/preferences
// @desc    Update user preferences (notifications, health sync, etc)
// @access  Private
router.patch('/preferences', userController.updatePreferences);

<<<<<<<< HEAD:src/routes/me.js
// @route   PATCH /me/points
// @desc    Add points to user profile
// @access  Private
router.patch('/points', userController.addPoints);

// @route   POST /me/activities/complete
// @desc    Mark an activity as completed
// @access  Private
router.post('/activities/complete', userController.completeActivity);
========
// @route   GET /me/privacy
// @desc    Retrieve user privacy settings
// @access  Private
router.get('/privacy', userController.getPrivacySettings);

// @route   GET /me/export
// @desc    Export all user data as JSON
// @access  Private
router.get('/export', userController.exportUserData);
>>>>>>>> M4:src/routes/profileRoutes.js

// @route   POST /me/avatar
// @desc    Upload profile picture
// @access  Private
const upload = require('../middleware/upload');
router.post('/avatar', (req, res, next) => {
    upload.single('avatar')(req, res, function (err) {
        if (err) {
            // Check if it's a Multer error
            if (err instanceof require('multer').MulterError) {
                return res.status(400).json({ error: `Upload error: ${err.message}` });
            }
            return res.status(400).json({ error: err.message || err });
        }
        next();
    });
}, userController.uploadAvatar);

module.exports = router;
