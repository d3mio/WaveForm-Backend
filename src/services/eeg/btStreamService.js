/**
 * btStreamService.js  –  Bluetooth Classic SPP → DSP bridge
 * ──────────────────────────────────────────────────────────────
 * Connects to the WaveForm-EEG ESP32 via /dev/cu.WaveForm-EEG
 * and feeds raw ADC samples into the shared DSP singleton.
 *
 * Key behaviours:
 *  • Auto-detects the /dev/cu.* BT port on startup
 *  • Auto-reconnects with exponential back-off (1s → 2s → 4s … 30s max)
 *    whenever macOS drops the SPP connection
 *  • Sends a periodic keep-alive '\n' byte to prevent macOS idle-timeout
 */

const { SerialPort }     = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const dsp                = require('../../utils/dsp');
const fs                 = require('fs');

const BT_PORT_PATTERNS = ['WaveForm-EEG', 'waveform-eeg', 'waveform', 'ESP32test', 'HC-05', 'HC-06', 'Bluetooth-Serial'];
const BAUD_RATE        = 115200;
const KEEP_ALIVE_MS    = 2000;   // Increased frequency (2s) to keep macOS SPP active
const MIN_RETRY_MS     = 1000;   // first retry after 1 s
const MAX_RETRY_MS     = 30000;  // cap back-off at 30 s

class BTStreamService {
    constructor() {
        this.port          = null;
        this.parser        = null;
        this.isConnected   = false;
        this.portPath      = null;
        this._retryDelay   = MIN_RETRY_MS;
        this._retryTimer   = null;
        this._keepAlive    = null;
        this._stopping     = false;
    }

    // ── Scan /dev/ directly (more reliable than SerialPort.list for BT on macOS)
    _scanDevForBTPorts() {
        try {
            const devFiles = fs.readdirSync('/dev');
            return devFiles
                .filter(f => f.startsWith('cu.') && BT_PORT_PATTERNS.some(p =>
                    f.toLowerCase().includes(p.toLowerCase())
                ))
                .map(f => `/dev/${f}`);
        } catch {
            return [];
        }
    }

    // ─────────────────────────────────────────────────── detect ────────────────
    async detectBTPort() {
        const paths = this._scanDevForBTPorts();
        if (paths.length === 0) return null;
        return { path: paths[0], manufacturer: 'ESP32 Bluetooth' };
    }

    // ─────────────────────────────────── list (for frontend) ───────────────────
    async listBTPorts() {
        const paths = this._scanDevForBTPorts();
        return paths.map(p => ({
            path:           p,
            manufacturer:   'ESP32 Bluetooth (WaveForm-EEG)',
            type:           'bluetooth',
            isLikelyDevice: true,
        }));
    }

    // ─────────────────────────────────────────────────── connect ───────────────
    async connect(portPath) {
        this._stopping = false;
        this.portPath  = portPath;
        await this._openPort(portPath);
    }

    // ─────────────────────────────────── auto-detect + connect ─────────────────
    async autoConnect() {
        this._stopping = false;
        
        // If already connected or connecting, don't start a new scan/open sequence
        if (this.isConnected) return this.portPath;
        if (this._retryTimer) return null; // already in a reconnect loop

        const found = await this.detectBTPort();
        if (!found) return null;
        this.portPath = found.path;
        
        await this._openPort(found.path);
        
        // Only return path if we actually succeeded in opening it initially
        // Otherwise return null so the master service knows to use its own fallback
        return this.isConnected ? found.path : null;
    }

    // ─────────────────────────────────────────────────── internal open ─────────
    async _openPort(portPath) {
        // Clean up any previous port
        this._clearKeepAlive();
        if (this.port) {
            try { 
                if (this.port.isOpen) {
                    this.port.close();
                }
                this.port.removeAllListeners(); 
            } catch (_) {}
            this.port = null;
        }
        this.isConnected = false;

        return new Promise((resolve) => {
            console.log(`[BT Stream] Connecting to ${portPath}...`);

            const port = new SerialPort({ path: portPath, baudRate: BAUD_RATE });
            this.port  = port;

            port.once('open', () => {
                console.log(`[BT Stream] Connected via Bluetooth: ${portPath}`);
                this.isConnected = true;
                this._retryDelay = MIN_RETRY_MS; // reset back-off on success
                
                // Assert DTR to ensure virtual port stays active
                port.set({ dtr: true }, (err) => {
                    if (err) console.warn('[BT Stream] Failed to set DTR:', err.message);
                });

                // Send a START command immediately. 
                // Many ESP32 SPP firmwares stop sending if no consumer acknowledges or writes.
                port.write('START\n', (err) => {
                    if (err) console.warn('[BT Stream] Failed to send START command:', err.message);
                });

                this._startKeepAlive(port);
                resolve();
            });

            const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));
            parser.on('data', line => this._handleLine(line));
            this.parser = parser;

            port.once('close', () => {
                console.log('[BT Stream] Connection closed.');
                this.isConnected = false;
                this._clearKeepAlive();
                if (!this._stopping) this._scheduleReconnect();
            });

            port.once('error', (err) => {
                console.warn(`[BT Stream] Error: ${err.message}`);
                this.isConnected = false;
                this._clearKeepAlive();
                try { if (port.isOpen) port.close(); } catch (_) {}
                if (!this._stopping) this._scheduleReconnect();
                resolve(); // don't block server startup on BT error
            });
        });
    }

    // ─────────────────────── exponential back-off retry ────────────────────────
    _scheduleReconnect() {
        if (this._stopping || !this.portPath) return;
        if (this._retryTimer) return; // Prevent duplicate timers

        const delay = this._retryDelay;
        console.log(`[BT Stream] Reconnecting in ${delay / 1000}s...`);
        this._retryTimer = setTimeout(async () => {
            this._retryTimer = null; // Clear timer when it fires
            if (this._stopping || !this.portPath) return;
            // Double the delay up to MAX
            this._retryDelay = Math.min(this._retryDelay * 2, MAX_RETRY_MS);
            try {
                await this._openPort(this.portPath);
            } catch (e) {
                console.warn('[BT Stream] Reconnect attempt failed:', e.message);
                this._scheduleReconnect();
            }
        }, delay);
    }

    // ─────────────── keep-alive: send '\n' every 5s to prevent idle drop ───────
    _startKeepAlive(port) {
        this._clearKeepAlive();
        this._keepAlive = setInterval(() => {
            if (port.isOpen) {
                port.write('\n', (err) => {
                    if (err) console.warn('[BT Stream] Keep-alive write error:', err.message);
                });
            }
        }, KEEP_ALIVE_MS);
    }

    _clearKeepAlive() {
        if (this._keepAlive) { clearInterval(this._keepAlive); this._keepAlive = null; }
    }

    // ─────────────────────────────────────── feed data to DSP ──────────────────
    _handleLine(line) {
        const raw = line.trim();
        if (!raw || raw.startsWith('RATE') || raw.startsWith('WAVEFORM') ||
            raw.startsWith('ADC')  || raw.startsWith('FS')   ||
            raw.startsWith('ERROR')) return;
        const val = parseFloat(raw);
        if (!isNaN(val)) dsp.pushRawValue(val);
    }

    // ─────────────────────────────────────────────────── disconnect ────────────
    disconnect() {
        this._stopping = true;
        if (this._retryTimer) clearTimeout(this._retryTimer);
        this._clearKeepAlive();
        if (this.port && this.port.isOpen) {
            try { this.port.close(); } catch (_) {}
        }
        this.isConnected = false;
        this.portPath    = null;
    }
}

module.exports = new BTStreamService();
