const router = require('express').Router();
const statsController = require('../controllers/statsController');
const authMiddleware  = require('../middleware/auth');

/**
 * Protected routes for monitoring user statistics and trends.
 */
router.use(authMiddleware);

// Get a summary of user EEG and Mood stats
router.get('/', statsController.getUserStats);

module.exports = router;
