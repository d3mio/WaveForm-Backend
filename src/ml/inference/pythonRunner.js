const { spawn } = require('child_process');
const path = require('path');

class PythonRunner {
    constructor() {
        this.pythonProcess = null;
        this.isReady = false;
        this.callbacks = []; // Queue for pending predictions

        // this.init(); // Temporarily disabled to stabilize backend
    }

    init() {
        // Path to the virtualenv python executable
        // We look for .venv/Scripts/python.exe on Windows or .venv/bin/python on Unix
        const isWindows = process.platform === 'win32';
        const venvSubfolder = isWindows ? 'Scripts' : 'bin';
        const pythonBinary = isWindows ? 'python.exe' : 'python';
        
        // Potential locations for the venv
        const localVenv = path.resolve(__dirname, '../../../.venv', venvSubfolder, pythonBinary);
        const legacyVenv = path.resolve(__dirname, '../../../../Waveform-1.0/.venv', venvSubfolder, pythonBinary);
        
        // Fallback to system python if venv is not found
        let pythonExecutable = 'python'; // Default to PATH

        const fs = require('fs');
        if (fs.existsSync(localVenv)) {
            pythonExecutable = localVenv;
        } else if (fs.existsSync(legacyVenv)) {
            pythonExecutable = legacyVenv;
        }

        const scriptPath = path.join(__dirname, 'ml_bridge.py');

        try {
            this.pythonProcess = spawn(pythonExecutable, [scriptPath]);
            console.log('[ML Bridge] Spawning Python inference process...');

            this.pythonProcess.stdout.on('data', (data) => {
                const lines = data.toString().split('\n').filter(l => l.trim() !== '');
                
                for (const line of lines) {
                    try {
                        const parsed = JSON.parse(line);
                        
                        if (parsed.status === 'ready') {
                            console.log('[ML Bridge] Python Engine is loaded and ready.');
                            this.isReady = true;
                            continue;
                        }

                        if (parsed.error) {
                            console.error('[ML Bridge] Python Error:', parsed.error);
                            this.resolveNextCallback(null);
                            continue;
                        }

                        // Resolve the oldest pending callback with the prediction result
                        this.resolveNextCallback(parsed);

                    } catch (e) {
                        console.error('[ML Bridge] Failed to parse python stdout:', line);
                        this.resolveNextCallback(null);
                    }
                }
            });

            this.pythonProcess.on('error', (err) => {
                if (err.code === 'ENOENT') {
                    console.error('[ML Bridge] CRITICAL: Python was not found on this system. Real-time EEG analysis will use fallback mode.');
                    this.isReady = false;
                    // Don't restart if Python is completely missing
                } else {
                    console.error('[ML Bridge] Failed to spawn python process:', err);
                }
            });

            this.pythonProcess.on('close', (code) => {
                if (code === 9009) {
                    console.error('[ML Bridge] CRITICAL: Python command failed (9009). Real-time EEG analysis will use fallback mode.');
                    this.isReady = false;
                    // Don't restart if it's a "command not found" error
                    return;
                }

                console.log(`[ML Bridge] Python process exited with code ${code}. Restarting in 10s...`);
                this.isReady = false;
                setTimeout(() => this.init(), 10000);
            });

        } catch (error) {
            console.error('[ML Bridge] Unexpected error during python initialization:', error);
        }
    }

    resolveNextCallback(result) {
        if (this.callbacks.length > 0) {
            const cb = this.callbacks.shift(); // Dequeue
            cb(result);
        }
    }

    /**
     * Sends the 5 bands to the Python script and returns a Promise with the generated prediction
     */
    predict(bands) {
        return new Promise((resolve) => {
            if (!this.isReady || !this.pythonProcess) {
                // If the bridge is down, return a safe fallback matching the desktop app
                return resolve(this.getFallbackPrediction(bands));
            }

            // Save the resolver so the stdout listener can fire it when Python responds
            this.callbacks.push(resolve);
            
            // Send the JSON string to Python stdin
            this.pythonProcess.stdin.write(JSON.stringify(bands) + '\n');
        });
    }

    getFallbackPrediction(bands) {
        const b = bands.beta || 1;
        const a = bands.alpha || 1;
        const r = b / (a + 0.000001);

        let si = 0;
        if (r >= 2.5) si = 2;
        else if (r >= 1.2) si = 1;

        let di = 0;
        if (a < 15) di = 3;
        else if (a < 25) di = 2;
        else if (a < 40) di = 1;

        const STRESS_LABELS = ["Low", "Moderate", "High"];
        const DEPRESSION_LABELS = ["Minimal", "Mild", "Moderate", "Severe"];
        
        return {
            stress_level: si,
            stress_label: STRESS_LABELS[si],
            stress_color: ["#10b981", "#f59e0b", "#ef4444"][si],
            depression_level: di,
            depression_label: DEPRESSION_LABELS[di],
            depression_color: ["#10b981", "#a3e635", "#f59e0b", "#ef4444"][di],
            emotion_idx: 0,
            emotion_label: "Calm",
            emotion_color: "#10b981",
            fallback: true
        };
    }
}

// Export as singleton to keep one persistent python process
module.exports = new PythonRunner();
