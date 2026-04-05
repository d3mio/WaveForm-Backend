const Activity = require('../../models/Activity');

/**
 * Get user's activity log
 */
exports.getUserActivities = async (req, res) => {
    try {
        const activities = await Activity.find({ user: req.userId })
            .sort({ createdAt: -1 })
            .limit(20);
        res.status(200).json(activities);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * Helper function to log activity (to be used internally)
 */
exports.logActivity = async (userId, action, description, targetId = null) => {
    try {
        const activity = new Activity({
            user: userId,
            action,
            description,
            targetId
        });
        await activity.save();
    } catch (err) {
        console.error('Error logging activity:', err.message);
    }
};
