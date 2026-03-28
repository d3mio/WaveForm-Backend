const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST /auth/signup
// @desc    Register new user
router.post('/signup', authController.signup);

// @route   POST /auth/login
// @desc    Authenticate user & get token
router.post('/login', authController.login);

// @route   POST /auth/google-login
// @desc    Authenticate with Google
router.post('/google-login', authController.googleLogin);

// @route   POST /auth/logout
// @desc    Logout user (frontend should clear token, backend can handle additional cleanup)
// @access  Private
router.post('/logout', (req, res) => {
    // In a stateless JWT system, the frontend just clears the token.
    // Optionally, if using sessions or token blacklisting, logic goes here.
    res.json({ message: 'Logged out successfully' });
});

module.exports = router;
