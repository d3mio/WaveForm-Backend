
const router = require('express').Router();
const userController = require('../controllers/userController');

// Profile Management
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

// Settings Management
router.put('/settings', userController.updateSettings);

module.exports = router;
