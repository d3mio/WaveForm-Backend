const router = require('express').Router();
const eegController = require('../controllers/eegController');

/**
 * Routes for the Brain Wave (EEG) Monitoring system.
 */

// Provides real-time streaming data of brain activity
router.get('/stream', eegController.getRealTimeData);

// Retrieves a list of saved brain wave recordings
router.get('/history', eegController.getSessionHistory);

// Signal quality diagnostics for the connected device
router.get('/diagnostics', eegController.getDiagnostics);

// Lists all available serial port devices on the host machine
router.get('/devices', eegController.listDevices);

// Connect to a specific device by port path
router.post('/connect', eegController.connectDevice);

module.exports = router;
