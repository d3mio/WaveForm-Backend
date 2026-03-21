const pythonRunner = require('../ml/inference/pythonRunner');

/**
 * High-level AI Inference Service.
 * Wraps the raw Python ML bridge to provide a clean API for Stress/Emotion analysis.
 */
class InferenceService {
    /**
     * Analyzes averaged EEG band powers and returns a prediction object.
     * @param {Object} bands { delta, theta, alpha, beta, gamma }
     * @returns {Promise<Object>} { stress_level, stress_label, emotion_label, ... }
     */
    async analyze(bands) {
        try {
            if (!bands) throw new Error('No band data provided for AI inference');

            // Send to persistent Python process via stdin/stdout bridge
            const result = await pythonRunner.predict(bands);
            
            if (!result || result.error) {
                console.warn('[Inference Service] ML Bridge returned error or empty. Using safe fallback.');
                return pythonRunner.getFallbackPrediction(bands);
            }

            return {
                ...result,
                timestamp: Date.now(),
                status: 'success'
            };
        } catch (error) {
            console.error('[Inference Service] Analysis failed:', error.message);
            return pythonRunner.getFallbackPrediction(bands);
        }
    }

    /**
     * Formats the prediction for user consumption (clean labels).
     */
    getSummary(prediction) {
        return `Stress: ${prediction.stress_label}, Emotion: ${prediction.emotion_label}`;
    }
}

module.exports = new InferenceService();
