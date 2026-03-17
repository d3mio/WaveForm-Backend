const fft = require('fft-js').fft;
const fftUtil = require('fft-js').util;

/**
 * Handles buffering of raw 250Hz ADC data and Fast Fourier Transform (FFT) analysis.
 *
 * Two separate concerns:
 *  1. REALTIME  – updates every ~1 second (when 256 samples are collected).
 *                 Produces per-band time-domain waveform traces for the live chart.
 *  2. AI WINDOW – accumulates band-power samples for 10 minutes (600 s), then
 *                 fires a callback with the averaged bands for the ML engine.
 */
class DSP {
    constructor(sampleRate = 250, bufferSize = 256) {
        this.sampleRate = sampleRate;
        this.bufferSize = bufferSize;

        // ── Realtime input ring buffer ──────────────────────────────────────
        this.buffer = [];

        // ── Rolling time-domain trace (last HISTORY_LEN raw values, DC-removed)
        //    Used to derive per-band visual waveforms on the frontend
        this.HISTORY_LEN = 100;
        this.rollingRaw  = Array(this.HISTORY_LEN).fill(0);  // DC-centred raw

        // ── Latest one-second band powers ──────────────────────────────────
        this.latestBands = { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0, stressIndex: 0 };

        // ── Per-band time-domain filtered traces for the multiband chart ────
        // These are computed by isolating frequency bins via FFT masking and
        // synthesising the matching sinusoidal components from the real data.
        this.bandWaveforms = {
            delta: Array(this.HISTORY_LEN).fill(0),
            theta: Array(this.HISTORY_LEN).fill(0),
            alpha: Array(this.HISTORY_LEN).fill(0),
            beta:  Array(this.HISTORY_LEN).fill(0),
            gamma: Array(this.HISTORY_LEN).fill(0),
        };

        // ── 10-minute AI accumulator ────────────────────────────────────────
        // Every FFT cycle (~1 s) we push the current band powers here.
        // After 600 cycles (≈10 min) we average and fire onWindowComplete.
        this.AI_WINDOW_CYCLES  = 600;
        this.aiAccumulator     = [];
        this.onWindowComplete  = null;
        this.lastAIPrediction  = null;
        this.aiWindowStart     = Date.now();
        this.aiSecondsElapsed  = 0;

        // ── Real measured sample rate tracking ──────────────────────────────
        // Count samples received in the current 1-second window, then latch
        // the result each second for accurate Hz measurement.
        this.totalSamplesReceived  = 0;   // absolute count since startup
        this.samplesThisSecond     = 0;   // counter for current 1-s window
        this.measuredSampleRate    = 0;   // latched Hz value, updated each second
        this.fftCyclesCompleted    = 0;   // how many FFT windows fired
        this.snrDb                 = 0;   // measured Signal-to-Noise ratio (dB)

        // Tick the rate counter every 1000 ms
        this._rateTimer = setInterval(() => {
            this.measuredSampleRate = this.samplesThisSecond;
            this.samplesThisSecond  = 0;
        }, 1000);
    }

    // ── Public: register callback for the 10-min window ──────────────────────
    setAIWindowCallback(fn) {
        this.onWindowComplete = fn;
    }

    // ── Public: push one raw ADC sample ──────────────────────────────────────
    pushRawValue(val) {
        if (typeof val !== 'number' || isNaN(val)) return false;

        this.totalSamplesReceived++;
        this.samplesThisSecond++;

        this.buffer.push(val);

        if (this.buffer.length >= this.bufferSize) {
            this.computeFFT();
            this.fftCyclesCompleted++;
            // 50% overlap for smooth updates
            this.buffer = this.buffer.slice(this.bufferSize / 2);
            return true;
        }
        return false;
    }

    // ── Windowing ─────────────────────────────────────────────────────────────
    applyHanningWindow(data) {
        const N = data.length;
        return data.map((v, i) => v * 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1))));
    }

    // ── Core DSP pipeline (runs ~every 1 second) ──────────────────────────────
    computeFFT() {
        // 1. DC-remove: centre around zero
        const mean    = this.buffer.reduce((a, b) => a + b, 0) / this.buffer.length;
        const centred = this.buffer.map(v => v - mean);

        // 2. Update rolling raw history (append last 20 new samples)
        const newSlice = centred.slice(-20);
        this.rollingRaw = [...this.rollingRaw.slice(newSlice.length), ...newSlice];

        // 3. Hanning window
        const windowed = this.applyHanningWindow(centred);

        try {
            // 4. FFT
            const phasors    = fft(windowed);
            const magnitudes = fftUtil.fftMag(phasors);
            const frequencies = fftUtil.fftFreq(phasors, this.sampleRate);

            // 5. Band powers
            const bands = this.extractBands(frequencies, magnitudes);
            this.latestBands = bands;

            // 5b. Compute real SNR in dB:
            //     Signal = EEG-relevant power (0.5–45 Hz)
            //     Noise  = High-freq power (45 Hz → Nyquist)
            let signalPwr = 0, noisePwr = 0;
            for (let i = 0; i < frequencies.length; i++) {
                const pwr = magnitudes[i] * magnitudes[i];
                if (frequencies[i] >= 0.5 && frequencies[i] < 45) signalPwr += pwr;
                else if (frequencies[i] >= 45) noisePwr += pwr;
            }
            if (noisePwr > 0 && signalPwr > 0) {
                this.snrDb = parseFloat((10 * Math.log10(signalPwr / noisePwr)).toFixed(1));
            }

            // 6. Per-band time-domain waveforms (frequency-domain synthesis)
            this.buildBandWaveforms(frequencies, magnitudes, phasors);

            // 7. Accumulate for 10-min AI window
            this.accumulateForAI(bands);

        } catch (err) {
            console.error('[DSP] FFT error:', err.message);
        }
    }

    // ── Build per-band time-domain traces via inverse FFT masking ─────────────
    //    For each band, zero out all FFT bins outside that band, then reconstruct
    //    a real-valued time signal – this is a proper frequency-domain bandpass filter.
    buildBandWaveforms(frequencies, magnitudes, phasors) {
        const BANDS = {
            delta: [0.5,  4],
            theta: [4,    8],
            alpha: [8,   12],
            beta:  [13,  30],
            gamma: [30,  45],
        };

        const N = phasors.length;

        for (const [name, [lo, hi]] of Object.entries(BANDS)) {
            // Build a masked cosine reconstruction from only the in-band bins
            const timeSignal = new Array(this.HISTORY_LEN).fill(0);
            let addedBins = 0;

            for (let k = 0; k < N / 2; k++) {
                const freq = frequencies[k];
                if (freq < lo || freq >= hi) continue;

                const amp   = magnitudes[k] / (N / 2);   // normalised amplitude
                const phase = Math.atan2(phasors[k][1], phasors[k][0]);

                for (let t = 0; t < this.HISTORY_LEN; t++) {
                    // time axis covers the last HISTORY_LEN samples at sampleRate
                    const tSec = t / this.sampleRate;
                    timeSignal[t] += amp * Math.cos(2 * Math.PI * freq * tSec + phase);
                }
                addedBins++;
            }

            // If no bins in this band, carry over previous (flat line is misleading)
            if (addedBins > 0) {
                // Normalise to ±1 so all bands are on the same y-scale
                const peak = Math.max(...timeSignal.map(Math.abs)) || 1;
                this.bandWaveforms[name] = timeSignal.map(v => v / peak);
            }
        }
    }

    // ── 10-minute accumulator ─────────────────────────────────────────────────
    accumulateForAI({ delta, theta, alpha, beta, gamma }) {
        this.aiAccumulator.push({ delta, theta, alpha, beta, gamma });
        this.aiSecondsElapsed++;

        if (this.aiAccumulator.length >= this.AI_WINDOW_CYCLES) {
            // Average over the whole window
            const n   = this.aiAccumulator.length;
            const avg = {
                delta: this.aiAccumulator.reduce((s, b) => s + b.delta, 0) / n,
                theta: this.aiAccumulator.reduce((s, b) => s + b.theta, 0) / n,
                alpha: this.aiAccumulator.reduce((s, b) => s + b.alpha, 0) / n,
                beta:  this.aiAccumulator.reduce((s, b) => s + b.beta,  0) / n,
                gamma: this.aiAccumulator.reduce((s, b) => s + b.gamma, 0) / n,
            };

            const elapsed = Math.round((Date.now() - this.aiWindowStart) / 1000);
            console.log(`[DSP] 10-min AI window complete (~${elapsed}s). Firing ML update.`);

            // Fire the callback (eegStreamService will call pythonRunner.predict)
            if (typeof this.onWindowComplete === 'function') {
                this.onWindowComplete(avg);
            }

            // Reset for next window
            this.aiAccumulator  = [];
            this.aiWindowStart  = Date.now();
            this.aiSecondsElapsed = 0;
        }
    }

    // ── Band power extraction from FFT magnitudes ─────────────────────────────
    extractBands(frequencies, magnitudes) {
        const b = { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 };

        for (let i = 0; i < frequencies.length; i++) {
            const f    = frequencies[i];
            const pwr  = magnitudes[i] * magnitudes[i];
            if (f >= 0.5 && f < 4)  b.delta += pwr;
            if (f >= 4   && f < 8)  b.theta += pwr;
            if (f >= 8   && f < 12) b.alpha += pwr;
            if (f >= 13  && f < 30) b.beta  += pwr;
            if (f >= 30  && f < 45) b.gamma += pwr;
        }

        const stressIndex = b.alpha > 0.0001
            ? parseFloat(Math.min(b.beta / b.alpha / 1.5, 10).toFixed(2))
            : 0;

        return {
            delta: Math.round(b.delta),
            theta: Math.round(b.theta),
            alpha: Math.round(b.alpha),
            beta:  Math.round(b.beta),
            gamma: Math.round(b.gamma),
            stressIndex,
        };
    }

    // ── Getters ───────────────────────────────────────────────────────────────
    getLatestBands()    { return this.latestBands; }
    getBandWaveforms()  { return this.bandWaveforms; }
    getAIProgress()     {
        // Return % progress through current 10-min window for the UI countdown
        return Math.min(
            Math.round((this.aiAccumulator.length / this.AI_WINDOW_CYCLES) * 100), 99
        );
    }
}

module.exports = new DSP();
