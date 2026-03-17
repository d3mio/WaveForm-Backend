const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

/**
 * Handles communication with the ESP32 hardware via USB Serial.
 * Integrates with the existing WaveForm protocol.
 */
class EegStreamService {
    constructor() {
        this.portName = process.env.SERIAL_PORT || 'COM3'; // Fallback to COM3 for Windows
        this.baudRate = 115200;
        this.isConnected = false;
        this.lastData = {
            timestamp: Date.now(),
            raw: { Fp1: 0, Fp2: 0, F7: 0, F8: 0, T3: 0, T4: 0, C3: 0, C4: 0 },
            bands: { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 },
            quality: 'searching'
        };

        this.initSerial();
    }

    initSerial() {
        try {
            this.port = new SerialPort({
                path: this.portName,
                baudRate: this.baudRate,
                autoOpen: true
            });

            this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

            this.port.on('open', () => {
                console.log(`✅ Serial Port Opened: ${this.portName}`);
                this.isConnected = true;
            });

            this.port.on('error', (err) => {
                console.warn(`❌ Serial Port Error: ${err.message}`);
                this.isConnected = false;
            });

            this.parser.on('data', (line) => {
                this.handleIncomingData(line);
            });

        } catch (error) {
            console.error('Serial Initialization Failed:', error.message);
        }
    }

    handleIncomingData(line) {
        // Simple protocol parsing based on README
        if (line.startsWith('WAVEFORM_START')) {
            console.log('🚀 WaveForm Handshake Received');
            return;
        }

        if (line.startsWith('RATE:')) {
            // Timing diagnostic
            return;
        }

        const value = parseInt(line);
        if (!isNaN(value)) {
            // Map single channel raw value to the structure expected by the frontend
            // In a real multi-channel setup, we'd multiplex this
            const normalized = (value / 32767); // Normalizing 16-bit signed
            
            this.lastData = {
                timestamp: Date.now(),
                raw: { Fp1: normalized * 100 }, // Mocking single channel to Fp1
                bands: this.calculateMockBands(normalized),
                quality: 'good'
            };
        }
    }

    /**
     * In a full implementation, this would use FFT (Fast Fourier Transform).
     * For now, we derive approximate bands from the signal amplitude to keep the UI alive.
     */
    calculateMockBands(val) {
        const base = Math.abs(val);
        return {
            delta: base * 0.4 + Math.random() * 0.1,
            theta: base * 0.3 + Math.random() * 0.1,
            alpha: base * 0.8 + Math.random() * 0.1,
            beta: base * 0.5 + Math.random() * 0.1,
            gamma: base * 0.2 + Math.random() * 0.1
        };
    }

    getStreamData() {
        if (!this.isConnected) {
            // Fallback to simulation if hardware not found
            return this.generateSimulatedSample();
        }
        return this.lastData;
    }

    generateSimulatedSample() {
        return {
            timestamp: Date.now(),
            raw: { Fp1: (Math.random() - 0.5) * 100 },
            bands: {
                delta: Math.random() * 0.5,
                theta: Math.random() * 0.5,
                alpha: Math.random() * 0.8,
                beta: Math.random() * 0.4,
                gamma: Math.random() * 0.2
            },
            quality: 'demo'
        };
    }
}

module.exports = new EegStreamService();
