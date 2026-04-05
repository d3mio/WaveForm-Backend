const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const moodController = require('../controllers/moodController');

// All mood routes require authentication
router.use(authMiddleware);

// @route   POST /mood
// @desc    Saves a new mood check-in
router.post('/', moodController.saveMood);

// @route   GET /mood/history
// @desc    Retrieves the last 7 days of mood entries
router.get('/history', moodController.getMoodHistory);

module.exports = router;
