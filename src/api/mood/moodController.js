const Mood = require('../../models/Mood');

/**
 * Handles mood tracking and history for the user.
 */
const moodController = {
    // Saves a new mood entry
    async saveMood(req, res) {
        const userId = req.userId || (req.user && req.user.id);
        const { mood, score, note } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        if (!mood) {
            return res.status(400).json({ message: 'Mood type is required' });
        }

        try {
            const newMood = new Mood({
                userId,
                mood,
                score,
                note
            });

            await newMood.save();
            res.status(201).json({ message: 'Mood saved successfully', mood: newMood });
        } catch (error) {
            console.error('saveMood error:', error);
            res.status(500).json({ message: 'Failed to save mood' });
        }
    },

    // Retrieves recent mood history for the authenticated user
    async getMoodHistory(req, res) {
        const userId = req.userId || (req.user && req.user.id);

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        try {
            // Get last 7 days of moods
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const moods = await Mood.find({
                userId,
                timestamp: { $gte: sevenDaysAgo }
            }).sort({ timestamp: -1 });

            res.json(moods);
        } catch (error) {
            console.error('getMoodHistory error:', error);
            res.status(500).json({ message: 'Failed to fetch mood history' });
        }
    }
};

module.exports = moodController;
