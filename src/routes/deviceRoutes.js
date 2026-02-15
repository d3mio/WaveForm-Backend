const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');

/**
 * @route GET /api/devices/status
 * @desc Get Mock device status
 * @access Private
 */
router.get('/status', deviceController.getDeviceStatus);

/**
 * @route POST /api/devices/pair
 * @desc Simulate pairing
 * @access Private
 */
router.post('/pair', deviceController.pairDevice);

/**
 * @route POST /api/devices/disconnect
 * @desc Simulate disconnect
 * @access Private
 */
router.post('/disconnect', deviceController.disconnectDevice);

module.exports = router;
