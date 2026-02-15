/**
 * Simulates a continuous stream of brain wave (EEG) data for the monitor.
 */
class EegStreamService {
    constructor() {
        // We track 8 different sensor locations on the head
        this.channels = ['Fp1', 'Fp2', 'F7', 'F8', 'T3', 'T4', 'C3', 'C4'];
        this.sampleRate = 250; // The device measures data 250 times every second
    }

    // Creates a realistic fake sample of brain activity
    generateSample() {
        const timestamp = Date.now();
        const rawData = {};

        // Generate raw values for each sensor (simulating electrical noise)
        this.channels.forEach(channel => {
            rawData[channel] = (Math.random() - 0.5) * 100;
        });

        // Calculate power levels for different mental states
        const bands = {
            delta: Math.random() * 0.5, // Deep sleep
            theta: Math.random() * 0.5, // Drowsiness
            alpha: Math.random() * 0.8, // Relaxed focus (usually high in calm states)
            beta: Math.random() * 0.4,  // Active thinking
            gamma: Math.random() * 0.2  // High-level processing
        };

        return {
            timestamp,
            raw: rawData,
            bands,
            quality: 'good' // Confirming the sensor connection is solid
        };
    }

    // Provides the latest brain wave data pulse
    getStreamData() {
        return this.generateSample();
    }
}

module.exports = new EegStreamService();
