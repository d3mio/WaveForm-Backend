const eegStreamService = require('../services/eeg/eegStreamService');
const btStreamService  = require('../services/eeg/btStreamService');
const { SerialPort } = require('serialport');
const dsp = require('../utils/dsp');

/**
 * Handles communication for brain wave monitoring.
 */
class EegController {

    // Fetches live data samples from the EEG hardware
    getRealTimeData(req, res) {
        try {
            const data = eegStreamService.getStreamData();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: 'There was a problem receiving brain wave data' });
        }
    }

    // Retrieves recorded data from previous sessions
    async getSessionHistory(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        try {
            const EEGSession = require('../models/EEGSession');
            const history = await EEGSession.find({ userId }).sort({ startTime: -1 });
            res.json({ history });
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch EEG session history' });
        }
    }

    // ── NEW: Signal quality diagnostics ──────────────────────────────────────
    getDiagnostics(req, res) {
        try {
            const svc   = eegStreamService;
            const data  = svc.getStreamData();
            const bands = data.bands || {};

            // ── Real measured metrics from the DSP singleton ──────────────
            const measuredHz    = dsp.measuredSampleRate || 0;
            const totalPackets  = dsp.totalSamplesReceived || 0;
            const fftCycles     = dsp.fftCyclesCompleted || 0;
            const snrDb         = dsp.snrDb || 0;

            // Signal quality: % of power in EEG bands vs total (derived proxy)
            const eegPwr   = (bands.delta||0)+(bands.theta||0)+(bands.alpha||0)+(bands.beta||0);
            const totalPwr = eegPwr + (bands.gamma||0);
            const signalPct = totalPwr > 0
                ? Math.min(Math.round((eegPwr / totalPwr) * 100), 100) : 0;

            // Buffer fill
            const bufferFill = dsp.buffer
                ? Math.round((dsp.buffer.length / dsp.bufferSize) * 100) : 0;

            // Sample rate grade
            const rateGrade = measuredHz >= 230 ? 'Excellent' :
                              measuredHz >= 200 ? 'Good' :
                              measuredHz >= 100 ? 'Fair' : 'Poor';

            // SNR grade (EEG research standard: >10 dB = Good)
            const snrGrade = snrDb >= 15 ? 'Excellent' :
                             snrDb >= 10 ? 'Good' :
                             snrDb >= 5  ? 'Fair' : 'Poor';

            res.json({
                // ── Connection ──────────────────────────────────────────────
                connected:        svc.isConnected,
                simulationMode:   !svc.isConnected,
                devicePath:       svc.port ? svc.port.path : null,

                // ── Real measured sample rate ────────────────────────────────
                measuredSampleRateHz: measuredHz,       // actual samples/s from device
                targetSampleRateHz:   250,              // expected from ESP32 firmware
                sampleRateGrade:      rateGrade,
                totalPacketsReceived: totalPackets,     // total since server start
                fftCyclesCompleted:   fftCycles,        // how many 1-s DSP windows fired

                // ── Signal integrity ─────────────────────────────────────────
                snrDb:          snrDb,                  // real Signal-to-Noise ratio (dB)
                snrGrade:       snrGrade,
                signalQuality:  signalPct,              // EEG band power / total power %
                bufferFillPct:  bufferFill,             // how full the FFT input buffer is

                // ── Band powers (live from FFT) ──────────────────────────────
                bandPowers:     bands,
                stressIndex:    data.stressIndex || 0,

                // ── AI window ───────────────────────────────────────────────
                aiWindowProgress: dsp.getAIProgress ? dsp.getAIProgress() : 0,

                timestamp:      Date.now(),
            });
        } catch (err) {
            res.status(500).json({ error: 'Diagnostics unavailable: ' + err.message });
        }
    }

    // ── NEW: List available serial devices ───────────────────────────────────
    async listDevices(req, res) {
        try {
            const ports = await SerialPort.list();
            const mapped = ports
                .map(p => ({
                    path:         p.path,
                    manufacturer: p.manufacturer || 'Unknown',
                    serialNumber: p.serialNumber || null,
                    vendorId:     p.vendorId || null,
                    productId:    p.productId || null,
                    isLikelyDevice: (
                        p.path.includes('usbserial') || p.path.includes('usbmodem') ||
                        p.path.includes('SLAB')      || p.path.includes('UART') ||
                        (p.manufacturer || '').toLowerCase().includes('silicon') ||
                        (p.manufacturer || '').toLowerCase().includes('espressif') ||
                        (p.manufacturer || '').toLowerCase().includes('ftdi')
                    ),
                }))
                // Only show EEG-compatible USB-serial devices, not Bluetooth or debug ports
                .filter(p => p.isLikelyDevice);

            res.json({ devices: mapped, count: mapped.length });
        } catch (err) {
            res.status(500).json({ error: 'Failed to list serial devices: ' + err.message });
        }
    }

    // ── NEW: Connect to a specific device ────────────────────────────────────
    async connectDevice(req, res) {
        const { portPath } = req.body;
        if (!portPath) {
            return res.status(400).json({ error: 'portPath is required' });
        }
        try {
            await eegStreamService.connectToPort(portPath);
            res.json({ success: true, message: `Connected to ${portPath}` });
        } catch (err) {
            res.status(500).json({ error: 'Failed to connect: ' + err.message });
        }
    }

    // ── BT: list paired BT EEG ports ─────────────────────────────────────────
    async listBTDevices(req, res) {
        try {
            const ports = await btStreamService.listBTPorts();
            res.json({ devices: ports, count: ports.length });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // ── BT: connect to a specific BT port ────────────────────────────────────
    async connectBT(req, res) {
        const { portPath } = req.body;
        if (!portPath) return res.status(400).json({ error: 'portPath required' });
        try {
            await btStreamService.connect(portPath);
            res.json({ success: true, message: `BT connected to ${portPath}` });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // ── BT: disconnect ────────────────────────────────────────────────────────
    disconnectBT(req, res) {
        btStreamService.disconnect();
        res.json({ success: true });
    }
}

module.exports = new EegController();
