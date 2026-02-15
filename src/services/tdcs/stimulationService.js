const safetyProtocol = require('./safetyProtocolService');

/**
 * Manages the logic for running and tracking stimulation sessions.
 */
class StimulationService {
    constructor() {
        this.activeSession = null;
        this.timer = null;
    }

    // Begins a session if no other session is active and safety checks pass
    startSession(userId, currentmA, durationMin) {
        if (this.activeSession) {
            throw new Error('You already have a session running');
        }

        // Check if the settings are safe for the user
        const safetyCheck = safetyProtocol.validateParameters(currentmA, durationMin);
        if (!safetyCheck.valid) {
            throw new Error(safetyCheck.error);
        }

        // Set up the session data
        this.activeSession = {
            userId,
            currentmA,
            durationMin,
            startTime: Date.now(),
            status: 'running',
            remainingTime: durationMin * 60, // Track time in seconds
        };

        // Start a countdown timer that updates every second
        this.timer = setInterval(() => {
            if (this.activeSession && this.activeSession.remainingTime > 0) {
                this.activeSession.remainingTime--;
            } else {
                this.completeSession();
            }
        }, 1000);

        return this.activeSession;
    }

    // Stops a session manually
    stopSession(userId) {
        if (!this.activeSession) {
            throw new Error('No active session found to stop');
        }

        this.activeSession.status = 'stopped';
        clearInterval(this.timer);

        const sessionData = { ...this.activeSession };
        this.activeSession = null;
        return sessionData;
    }

    // Automatically ends the session when the time is up
    completeSession() {
        if (this.activeSession) {
            this.activeSession.status = 'completed';
            clearInterval(this.timer);
            // In a full version, we would save the results to a database here
            this.activeSession = null;
        }
    }

    // Provides current progress of the session
    getSessionStatus(userId) {
        if (this.activeSession) {
            const elapsed = Math.floor((Date.now() - this.activeSession.startTime) / 1000);
            return {
                isActive: true,
                ...this.activeSession,
                elapsed,
            };
        }
        return { isActive: false };
    }
}

module.exports = new StimulationService();
