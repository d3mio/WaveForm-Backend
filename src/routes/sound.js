const express = require('express');
const router = express.Router();
const soundController = require('../controllers/soundController');

// @route   GET /api/sounds
// @desc    Get all sounds
// @access  Public
router.get('/', soundController.getAllSounds);

// @route   POST /api/sounds
// @desc    Add a sound
// @access  Public (for now, usually Admin/Protected)
router.post('/', soundController.createSound);

module.exports = router;
