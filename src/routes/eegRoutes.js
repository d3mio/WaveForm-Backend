
const router = require('express').Router();
const eegController = require('../controllers/eegController');

router.get('/stream', eegController.getRealTimeData);
router.get('/history', eegController.getSessionHistory);

module.exports = router;
