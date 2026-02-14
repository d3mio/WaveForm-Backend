
const router = require('express').Router();
const tdcsController = require('../controllers/tdcsController');

router.post('/start', tdcsController.startSession);
router.post('/stop', tdcsController.stopSession);
router.get('/status', tdcsController.getStatus);

module.exports = router;
