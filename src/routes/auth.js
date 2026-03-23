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

module.exports = router;
