const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const userController = require('../controllers/userController');

// Public or guest-friendly routes
router.get('/activities', userController.getRecentActivities);

// Apply auth middleware to all subsequent routes in this file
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

// @route   GET /me/privacy
// @desc    Retrieve user privacy settings
// @access  Private
router.get('/privacy', userController.getPrivacySettings);

// @route   GET /me/export
// @desc    Export all user data as JSON
// @access  Private
router.get('/export', userController.exportUserData);

// @route   POST /me/avatar
// @desc    Upload profile picture
// @access  Private
router.post('/avatar', require('../middleware/upload').single('avatar'), userController.uploadAvatar);

module.exports = router;
