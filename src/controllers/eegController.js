
const eegStreamService = require('../services/eeg/eegStreamService');

class EegController {

    getRealTimeData(req, res) {
        try {
            const data = eegStreamService.getStreamData();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch EEG data' });
        }
    }

    getSessionHistory(req, res) {
        // TODO: Retrieve from DB
        res.json({ message: 'History not implemented yet', history: [] });
    }
}

module.exports = new EegController();
