const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const gameController = require('../controllers/gameController');

// Apply auth middleware to all routes in this file
router.use(authMiddleware);

// @route   POST /games/score
// @desc    Update high score for a game
// @access  Private
router.post('/score', gameController.updateScore);

// @route   GET /games/scores
// @desc    Get all high scores for current user
// @access  Private
router.get('/scores', gameController.getScores);

// @route   GET /games/score/:gameName
// @desc    Get high score for a specific game
// @access  Private
router.get('/score/:gameName', gameController.getGameHighScore);

module.exports = router;
