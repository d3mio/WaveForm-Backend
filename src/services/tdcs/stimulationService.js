
const safetyProtocol = require('./safetyProtocolService');

class StimulationService {
    constructor() {
        this.activeSession = null;
        this.timer = null;
    }

    startSession(userId, currentmA, durationMin) {
        if (this.activeSession) {
            throw new Error('A session is already active');
        }

        const safetyCheck = safetyProtocol.validateParameters(currentmA, durationMin);
        if (!safetyCheck.valid) {
            throw new Error(safetyCheck.error);
        }

        this.activeSession = {
            userId,
            currentmA,
            durationMin,
            startTime: Date.now(),
            status: 'running',
            remainingTime: durationMin * 60, // seconds
        };

        // Simulate session running
        this.timer = setInterval(() => {
            if (this.activeSession && this.activeSession.remainingTime > 0) {
                this.activeSession.remainingTime--;
            } else {
                this.completeSession();
            }
        }, 1000);

        return this.activeSession;
    }

    stopSession(userId) {
        if (!this.activeSession) {
            throw new Error('No active session found');
        }

        // Ideally verify userId matches

        this.activeSession.status = 'stopped';
        clearInterval(this.timer);
        const sessionData = { ...this.activeSession };
        this.activeSession = null;
        return sessionData;
    }

    completeSession() {
        if (this.activeSession) {
            this.activeSession.status = 'completed';
            clearInterval(this.timer);
            // Here you might save to DB history
            this.activeSession = null;
        }
    }

    getSessionStatus(userId) {
        if (this.activeSession) {
            // Update elapsed time just in case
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
