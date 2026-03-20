const router = require('express').Router();
const tdcsController = require('../controllers/tdcsController');

/**
 * Routes for controlling the stimulation device.
 */

// Starts a stimulation session
router.post('/start', tdcsController.startSession);

// Stops the stimulation session
router.post('/stop', tdcsController.stopSession);

// Retrieves the current progress of a session
router.get('/status', tdcsController.getStatus);

module.exports = router;
