
const stimulationService = require('../services/tdcs/stimulationService');

class TdcsController {

    startSession(req, res) {
        const { currentmA, durationMin } = req.body;
        const userId = req.user ? req.user.id : '1'; // Mock user

        if (!currentmA || !durationMin) {
            return res.status(400).json({ error: 'Missing parameters: currentmA, durationMin' });
        }

        try {
            const session = stimulationService.startSession(userId, parseFloat(currentmA), parseInt(durationMin));
            res.json({ message: 'Stimulation started', session });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    stopSession(req, res) {
        const userId = req.user ? req.user.id : '1';
        try {
            const session = stimulationService.stopSession(userId);
            res.json({ message: 'Stimulation stopped', session });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    getStatus(req, res) {
        const userId = req.user ? req.user.id : '1';
        const status = stimulationService.getSessionStatus(userId);
        res.json(status);
    }
}

module.exports = new TdcsController();
