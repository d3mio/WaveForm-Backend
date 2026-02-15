const router = require('express').Router();
const eegController = require('../controllers/eegController');

/**
 * Routes for the Brain Wave (EEG) Monitoring system.
 */

// Provides real-time streaming data of brain activity
router.get('/stream', eegController.getRealTimeData);

// Retrieves a list of saved brain wave recordings
router.get('/history', eegController.getSessionHistory);

module.exports = router;
