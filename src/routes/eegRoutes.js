const router = require('express').Router();
const eegController = require('../controllers/eegController');
const sessionStore  = require('../utils/sessionStore');

// Provides real-time streaming data of brain activity
router.get('/stream', eegController.getRealTimeData);

// Retrieves a list of saved brain wave recordings
router.get('/history', eegController.getSessionHistory);

// Signal quality diagnostics for the connected device
router.get('/diagnostics', eegController.getDiagnostics);

// Lists all available USB serial EEG devices
router.get('/devices', eegController.listDevices);

// Connect to a specific USB device by port path
router.post('/connect', eegController.connectDevice);

// Lists paired Bluetooth EEG devices (macOS SPP virtual ports)
router.get('/bt/devices', eegController.listBTDevices);

// Connect to a paired BT port (e.g. /dev/tty.WaveForm-EEG-SPPDev)
router.post('/bt/connect', eegController.connectBT);

// Disconnect BT
router.post('/bt/disconnect', eegController.disconnectBT);

// ── Session history, alerts, weekly trend (real 5-min AI data) ──────────────
router.get('/session/history', (req, res) => {
    res.json({ sessions: sessionStore.getRecent(50) });
});

router.get('/session/alerts', (req, res) => {
    res.json({ alerts: sessionStore.getAlerts() });
});

router.get('/session/weekly', (req, res) => {
    res.json({ trend: sessionStore.getWeeklyTrend() });
});

router.post('/session/config', (req, res) => {
    const { windowSeconds } = req.body;
    const dsp = require('../utils/dsp');
    dsp.AI_WINDOW_CYCLES = Math.max(30, parseInt(windowSeconds) || 300);
    res.json({ message: 'Session config updated', windowSeconds: dsp.AI_WINDOW_CYCLES });
});

module.exports = router;
