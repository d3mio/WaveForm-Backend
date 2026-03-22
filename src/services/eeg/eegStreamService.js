const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const config = require('./serialDeviceConfig');
const dsp = require('../../utils/dsp');
const pythonRunner = require('../../ml/inference/pythonRunner');

/**
 * Handles live EEG streaming from the USB-C IoT device.
 *
 * Realtime data  → streamed to the frontend every ~1 second (per FFT cycle)
 * AI predictions → updated every 10 minutes from averaged band powers
 */
class EegStreamService {
    constructor() {
        this.port      = null;
        this.parser    = null;
        this.isConnected = false;
        this._reconnectTimer = null;

        // Latest one-second DSP snapshot (bands + waveforms)
        this.latestData = null;

        // Last AI prediction — only updates every 10 minutes
        this.latestPrediction = {
            stress_label:       'Calibrating...',
            stress_color:       '#94A3B8',
            depression_label:   'Calibrating...',
            depression_color:   '#94A3B8',
            emotion_label:      'Calibrating...',
            emotion_color:      '#94A3B8',
            stress_confidence:  0,
            emotion_confidence: 0,
            stressIndex:        0,
        };

        // Register the 10-minute callback on the DSP singleton
        dsp.setAIWindowCallback((avgBands) => this.handleAIWindow(avgBands));

        this.initSerialConnection();
    }

    // ── Triggered by DSP every ~5 minutes ───────────────────────────────────
    async handleAIWindow(avgBands) {
        console.log('[EEG Service] Running 5-min AI analysis...');
        try {
            const prediction = await pythonRunner.predict(avgBands);
            if (prediction && !prediction.error) {
                this.latestPrediction = {
                    ...prediction,
                    stressIndex: avgBands.stressIndex || this.latestPrediction.stressIndex,
                    updatedAt:   Date.now(),
                };
                // Save to session store for history / alerts / weekly trend
                const sessionStore = require('../../utils/sessionStore');
                sessionStore.addSession({ bands: avgBands, prediction, durationMin: 5 });

                console.log(
                    `[EEG Service] AI result → Stress: ${prediction.stress_label}, ` +
                    `Emotion: ${prediction.emotion_label}, Depression: ${prediction.depression_label}`
                );
            }
        } catch (err) {
            console.error('[EEG Service] AI window prediction failed:', err.message);
        }
    }

    // ── Serial connection ────────────────────────────────────────────────────
    async initSerialConnection() {
        try {
            let path = config.PORT_PATH;

            if (!path) {
                const ports = await SerialPort.list();
                const usbPort = ports.find(p =>
                    p.path.includes('usb') || p.path.includes('SLAB') || p.path.includes('UART')
                );
                if (usbPort) {
                    path = usbPort.path;
                    console.log(`[EEG Service] Auto-detected USB device at ${path}`);
                }
            }

            if (!path) {
                // No USB found — try Bluetooth before falling back to simulation
                console.log('[EEG Service] No USB device found. Trying Bluetooth fallback...');
                try {
                    const btStreamService = require('./btStreamService');
                    const btPath = await btStreamService.autoConnect();
                    if (btPath) {
                        console.log(`[EEG Service] Bluetooth fallback active on ${btPath}`);
                        this.isConnected = true;
                        this.port = btStreamService.port; // reference for diagnostics
                        return; // BT service feeds same DSP — don't need simulation but won't loop here
                    }
                } catch (btErr) {
                    console.warn('[EEG Service] BT fallback failed:', btErr.message);
                }

                // Still no devices? Continue in simulation but keep looking
                if (!this.simInterval) {
                   console.log('[EEG Service] No devices found. Starting simulation mode...');
                   this.startSimulation();
                }
                this._scheduleReconnect();
                return;
            }

            // Prefer /dev/cu.* over /dev/tty.* on macOS for dial-out
            if (path.includes('/dev/tty.') && !config.PORT_PATH) {
                const cuPath = path.replace('/dev/tty.', '/dev/cu.');
                const ports = await SerialPort.list();
                if (ports.find(p => p.path === cuPath)) {
                    path = cuPath;
                }
            }

            this.port = new SerialPort({ 
                path, 
                baudRate: config.BAUD_RATE,
                autoOpen: false 
            });

            this.port.open((err) => {
                if (err) {
                    console.error('[EEG Service] Port open error:', err.message);
                    this._scheduleReconnect();
                    return;
                }
                
                // Assert DTR and RTS to start data flow
                this.port.set({ dtr: true, rts: true }, (err) => {
                    if (err) console.warn('[EEG Service] Failed to set DTR/RTS:', err.message);
                });

                console.log(`[EEG Service] connected to device on ${path} at ${config.BAUD_RATE} baud.`);
                this.isConnected = true;
                
                // Stop simulation if it was running
                if (this.simInterval) {
                    clearInterval(this.simInterval);
                    this.simInterval = null;
                    console.log('[EEG Service] Simulation stopped. switching to real hardware.');
                }
            });

            this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\n' }));
            this.parser.on('data', (line) => this.handleIncomingData(line));

            this.port.on('close', () => {
                console.log('[EEG Service] Connection closed.');
                this.isConnected = false;
                this._scheduleReconnect();
            });

            this.port.on('error', (err) => {
                console.log(`[EEG Service] Serial error: ${err.message}`);
                this.isConnected = false;
                this._scheduleReconnect();
            });

        } catch (err) {
            console.error('[EEG Service] Failed to init serial:', err.message);
            this._scheduleReconnect();
        }
    }

    _scheduleReconnect() {
        if (this._reconnectTimer) clearTimeout(this._reconnectTimer);
        this._reconnectTimer = setTimeout(() => this.initSerialConnection(), config.RECONNECT_INTERVAL);
    }

    // ── Public: switch to a user-selected serial port ────────────────────────
    async connectToPort(portPath) {
        // Close the existing port if open
        if (this.port && this.port.isOpen) {
            await new Promise((resolve) => this.port.close(resolve));
        }
        if (this.simInterval) {
            clearInterval(this.simInterval);
            this.simInterval = null;
        }
        this.isConnected = false;
        this.latestData  = null;

        // Force-set the path and reconnect
        const config = require('./serialDeviceConfig');
        const savedPath = config.PORT_PATH;
        config.PORT_PATH = portPath;
        await this.initSerialConnection();
        config.PORT_PATH = savedPath;
    }

    // ── Simulation fallback (when no USB device) ─────────────────────────────
    startSimulation() {
        // Clear any existing simulation to prevent memory leaks if re-initialized
        if (this.simInterval) {
            clearInterval(this.simInterval);
            this.simInterval = null;
        }

        // Push fake ADC values at 250 Hz so the DSP pipeline still fires
        const SIM_HZ = 250;
        let t = 0;
        const dt = 1 / SIM_HZ;

        this.simInterval = setInterval(() => {
            // Mix of EEG-like frequencies
            const val = 12000 +
                600  * Math.sin(2 * Math.PI * 2  * t) +  // delta 2 Hz
                300  * Math.sin(2 * Math.PI * 6  * t) +  // theta 6 Hz
                500  * Math.sin(2 * Math.PI * 10 * t) +  // alpha 10 Hz
                200  * Math.sin(2 * Math.PI * 20 * t) +  // beta  20 Hz
                80   * Math.sin(2 * Math.PI * 38 * t) +  // gamma 38 Hz
                50   * (Math.random() - 0.5);             // noise

            t += dt;
            dsp.pushRawValue(val);
            this.buildLatestSnapshot(val);
        }, 1000 / SIM_HZ);

        console.log('[EEG Service] Simulation mode started at 250 Hz.');
    }

    // ── Handle a single incoming line from the serial port ───────────────────
    handleIncomingData(line) {
        const rawStr = line.trim();
        if (!rawStr || rawStr.includes('RATE') || rawStr.includes('WAVEFORM') ||
            rawStr.includes('ADC') || rawStr.includes('FS')) return;

        const val = parseFloat(rawStr);
        if (isNaN(val)) return;

        const bufferComplete = dsp.pushRawValue(val);
        if (bufferComplete) {
            this.buildLatestSnapshot(val);
        }
    }

    // ── Build the snapshot served to the frontend ─────────────────────────────
    buildLatestSnapshot(val) {
        const bands         = dsp.getLatestBands();
        const bandWaveforms = dsp.getBandWaveforms();
        const aiProgress    = dsp.getAIProgress();

        this.latestData = {
            timestamp:   Date.now(),
            raw:         { value: val },
            bands: {
                delta: bands.delta,
                theta: bands.theta,
                alpha: bands.alpha,
                beta:  bands.beta,
                gamma: bands.gamma,
            },
            bandWaveforms,           // Per-band filtered traces for multiband chart
            stressIndex:   bands.stressIndex,
            quality:       'good',
            // Merge the cached 10-min AI prediction (doesn't change every second)
            ...this.latestPrediction,
            // Progress through the current AI window (0-99%)
            aiProgress,
            aiWindowSeconds: dsp.AI_WINDOW_CYCLES || 43200,
            isSimulated:     !!this.simInterval,
        };
    }

    // ── Public API for the /eeg/stream route ─────────────────────────────────
    getStreamData() {
        if (this.latestData) return this.latestData;
        // Nothing received yet – return safe defaults
        return {
            timestamp:    Date.now(),
            raw:          { value: 0 },
            bands:        { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 },
            bandWaveforms: {
                delta: [], theta: [], alpha: [], beta: [], gamma: []
            },
            stressIndex:  0,
            quality:      'calibrating',
            ...this.latestPrediction,
            aiProgress:   0,
            aiWindowSeconds: dsp.AI_WINDOW_CYCLES || 43200,
            isSimulated:     !!this.simInterval,
        };
    }
}

module.exports = new EegStreamService();
