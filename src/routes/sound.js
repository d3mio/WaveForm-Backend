const express = require('express');
const router = express.Router();
const soundController = require('../controllers/soundController');

// @route   GET /api/sounds
// @desc    Get all sounds
// @access  Public
router.get('/', soundController.getAllSounds);
router.get('/categories', soundController.getCategories);
router.post('/', soundController.createSound);

module.exports = router;
