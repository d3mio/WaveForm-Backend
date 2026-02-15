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
    getSessionHistory(req, res) {
        // This will be connected to the database in a future update
        res.json({ message: 'History reports are coming soon!', history: [] });
    }
}

module.exports = new EegController();
