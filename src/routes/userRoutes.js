const router = require('express').Router();
const userController = require('../controllers/userController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Routes for handling user profile and account configuration.
 */

// Configure the system to handle profile photo uploads
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueID = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueID + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// View and edit profile information
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

// Updates profile picture
router.post('/avatar', upload.single('avatar'), userController.uploadAvatar);

// Updates global app settings (notifications, health data links)
router.put('/preferences', userController.updatePreferences);

// Search for other users
router.get('/search', userController.searchUsers);

module.exports = router;
