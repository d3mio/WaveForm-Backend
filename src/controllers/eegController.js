const eegStreamService = require('../services/eeg/eegStreamService');

/**
 * Handles communication for brain wave monitoring.
 */
class EegController {

    // Fetches live data samples from the EEG hardware
    getRealTimeData(req, res) {
        try {
            const data = eegStreamService.getStreamData();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: 'There was a problem receiving brain wave data' });
        }
    }

    // Retrieves recorded data from previous sessions
    async getSessionHistory(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        try {
            const EEGSession = require('../models/EEGSession');
            const history = await EEGSession.find({ userId }).sort({ startTime: -1 });
            res.json({ history });
        } catch (error) {
            console.error('getSessionHistory error:', error);
            res.status(500).json({ error: 'Failed to fetch EEG session history' });
        }
    }
}

module.exports = new EegController();
