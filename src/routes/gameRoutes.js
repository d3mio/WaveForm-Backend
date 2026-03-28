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

// @route   GET /games/leaderboard/:gameName
// @desc    Get top 10 scores for a specific game
// @access  Private
router.get('/leaderboard/:gameName', gameController.getLeaderboard);

// @route   GET /games/summary
// @desc    Get aggregate stats for current user
// @access  Private
router.get('/summary', gameController.getUserGameSummary);

// @route   POST /games/session/start
// @desc    Start a new game session
// @access  Private
router.post('/session/start', gameController.startSession);

// @route   POST /games/session/end
// @desc    End an active game session
// @access  Private
router.post('/session/end', gameController.endSession);

module.exports = router;
