const router = require('express').Router();
const deviceController = require('../controllers/deviceController');

/**
 * Routes for managing the ICECAP-Lite wearable hardware.
 */

// Gets the current health and battery stats of the device
router.get('/status', deviceController.getDeviceStatus);

// Links the phone to the device wirelessly
router.post('/pair', deviceController.pairDevice);

// Unlinks the device
router.post('/disconnect', deviceController.disconnectDevice);

module.exports = router;
