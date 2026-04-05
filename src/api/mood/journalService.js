const JournalEntry = require('../../models/JournalEntry');

class JournalService {
    async getEntries(userId) {
        return await JournalEntry.find({ userId }).sort({ createdAt: -1 });
    }

    async saveEntry(userId, data) {
        const { id, text, mood, createdAt, updatedAt } = data;

        // If ID starts with 'temp_', it's a new entry from auto-save that wasn't yet persisted with a real ID
        // or we check if an entry with the same ID already exists.
        let entry;
        if (id && !id.startsWith('temp_')) {
            entry = await JournalEntry.findOne({ _id: id, userId });
        }

        const now = new Date();

        if (entry) {
            entry.text = text;
            entry.mood = mood;
            entry.updatedAt = updatedAt || now;
            return await entry.save();
        } else {
            return await JournalEntry.create({
                userId,
                text,
                mood,
                createdAt: createdAt || now,
                updatedAt: updatedAt || now
            });
        }
    }

    async deleteEntry(userId, entryId) {
        return await JournalEntry.findOneAndDelete({ _id: entryId, userId });
    }
}

module.exports = new JournalService();
