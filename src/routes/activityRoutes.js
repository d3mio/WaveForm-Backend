const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const auth = require('../middleware/auth');

/**
 * @route   GET /api/activities
 * @desc    Get user's activity log
 * @access  Private
 */
router.get('/', auth, activityController.getUserActivities);

module.exports = router;
