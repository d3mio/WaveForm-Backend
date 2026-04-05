const EEGSession = require('../../models/EEGSession');
const Mood = require('../../models/Mood');

/**
 * Aggregates EEG and Mood data for user statistics dashboards.
 */
exports.getUserStats = async (req, res) => {
    const userId = req.userId || (req.user && req.user.id);

    if (!userId) {
        return res.status(401).json({ error: 'User must be authenticated for stats' });
    }

    try {
        // 1. Session Counts (Total vs Latest)
        const totalSessions = await EEGSession.countDocuments({ userId });
        const latestSession = await EEGSession.findOne({ userId }).sort({ createdAt: -1 });

        // 2. Averages (Stress, Focus)
        const recentSessions = await EEGSession.find({ userId }).sort({ createdAt: -1 }).limit(10);
        let avgStress = 0;
        let avgFocus  = 0;

        if (recentSessions.length > 0) {
            avgStress = recentSessions.reduce((sum, s) => sum + (s.stressLevel || 0), 0) / recentSessions.length;
            avgFocus  = recentSessions.reduce((sum, s) => sum + (s.focusScore  || 0), 0) / recentSessions.length;
        }

        // 3. Mood Trend
        const recentMoods = await Mood.find({ userId }).sort({ createdAt: -1 }).limit(7);

        res.json({
            summary: {
                totalSessions,
                avgStress: parseFloat(avgStress.toFixed(1)),
                avgFocus:  parseFloat(avgFocus.toFixed(1)),
                latestSession: latestSession ? {
                    date: latestSession.createdAt,
                    stress: latestSession.stressLevel
                } : null
            },
            moods: recentMoods.map(m => ({
                label: m.label,
                percentage: m.percentage,
                date: m.createdAt
            }))
        });

    } catch (error) {
        console.error('getUserStats error:', error);
        res.status(500).json({ error: 'Internal system error while fetching stats' });
    }
};
