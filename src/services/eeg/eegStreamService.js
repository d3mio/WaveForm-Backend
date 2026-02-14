
class EegStreamService {
    constructor() {
        this.channels = ['Fp1', 'Fp2', 'F7', 'F8', 'T3', 'T4', 'C3', 'C4'];
        this.sampleRate = 250; // Hz
    }

    generateSample() {
        // Simulate EEG data (random noise + sine waves)
        const timestamp = Date.now();
        const data = {};

        this.channels.forEach(channel => {
            // Random value between -50 and 50 uV
            data[channel] = (Math.random() - 0.5) * 100;
        });

        // Simulate frequency bands power
        const bands = {
            delta: Math.random() * 0.5,
            theta: Math.random() * 0.5,
            alpha: Math.random() * 0.8, // Alpha usually dominant when relaxed
            beta: Math.random() * 0.4,
            gamma: Math.random() * 0.2
        };

        return {
            timestamp,
            raw: data,
            bands,
            quality: 'good' // Simulated signal quality
        };
    }

    getStreamData() {
        return this.generateSample();
    }
}

module.exports = new EegStreamService();
