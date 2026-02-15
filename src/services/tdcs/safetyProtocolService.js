const EventEmitter = require('events');

/**
 * Ensures all stimulation parameters stay within medical safety limits.
 */
class SafetyProtocolService extends EventEmitter {
    constructor() {
        super();
        this.MAX_CURRENT_MA = 2.0;   // Maximum allowed current (mA)
        this.MAX_DURATION_MIN = 20;  // Maximum allowed time (minutes)
    }

    // Validates that the requested settings are safe for the user
    validateParameters(currentmA, durationMin) {
        if (currentmA > this.MAX_CURRENT_MA) {
            return {
                valid: false,
                error: `Safety Alert: Current cannot exceed ${this.MAX_CURRENT_MA}mA for your health.`
            };
        }

        if (durationMin > this.MAX_DURATION_MIN) {
            return {
                valid: false,
                error: `Safety Alert: Session time cannot exceed ${this.MAX_DURATION_MIN} minutes.`
            };
        }

        return { valid: true };
    }

    // Checks the connection quality between electrodes and skin
    checkImpedance(impedanceValue) {
        // High impedance means a poor connection, which can be unsafe or ineffective
        if (impedanceValue > 10) {
            return { safe: false, error: 'Connection quality is too low. Please adjust electrodes.' };
        }
        return { safe: true };
    }
}

module.exports = new SafetyProtocolService();
