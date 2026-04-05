const stimulationService = require('../../services/tdcs/stimulationService');

/**
 * Handles requests related to tDCS stimulation sessions.
 */
class TdcsController {

    // Start a new stimulation session
    startSession(req, res) {
        const { currentmA, durationMin } = req.body;

        // If the user isn't logged in, we use a default ID for testing
        const userId = req.user ? req.user.id : '1';

        // Make sure we have the required information
        if (!currentmA || !durationMin) {
            return res.status(400).json({ error: 'Please provide both current and duration' });
        }

        try {
            const session = stimulationService.startSession(userId, parseFloat(currentmA), parseInt(durationMin));
            res.json({ message: 'Session started successfully', session });
        } catch (error) {
            // Send back safety validation errors
            res.status(400).json({ error: error.message });
        }
    }

    // Stop the currently running session
    async stopSession(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        try {
            const session = await stimulationService.stopSession(userId);
            res.json({ message: 'Session stopped', session });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    // Get the status of the ongoing session
    getStatus(req, res) {
        const userId = req.user ? req.user.id : '1';
        const status = stimulationService.getSessionStatus(userId);
        res.json(status);
    }
}

module.exports = new TdcsController();
