const journalService = require('../services/journalService');

class JournalController {
    async getEntries(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        try {
            const entries = await journalService.getEntries(userId);
            res.json(entries);
        } catch (error) {
            console.error('getEntries error:', error);
            res.status(500).json({ error: 'Failed to fetch journal entries' });
        }
    }

    async saveEntry(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        const { id, text, mood, createdAt, updatedAt } = req.body;

        try {
            const entry = await journalService.saveEntry(userId, { id, text, mood, createdAt, updatedAt });
            res.json(entry);
        } catch (error) {
            console.error('saveEntry error:', error);
            res.status(500).json({ error: 'Failed to save journal entry' });
        }
    }

    async deleteEntry(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        const { id } = req.params;

        try {
            await journalService.deleteEntry(userId, id);
            res.json({ message: 'Entry deleted successfully' });
        } catch (error) {
            console.error('deleteEntry error:', error);
            res.status(500).json({ error: 'Failed to delete entry' });
        }
    }
}

module.exports = new JournalController();
