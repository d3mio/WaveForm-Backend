const NotificationService = require('../../services/notifications/notificationService');

/**
 * Manages personalized alerts and system messages for the user.
 */

// Fetches all alerts for the logged-in user
exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : req.query.userId || '1';
        const notifications = await NotificationService.getNotifications(userId);
        res.status(200).json(notifications);
    } catch (error) {
        // Gracefully handle db disconnections by returning an empty list
        res.status(200).json([]);
    }
};

// Creates and sends a new alert message
exports.sendNotification = async (req, res) => {
    try {
        const { userId, title, message, type } = req.body;

        if (!userId || !title || !message) {
            return res.status(400).json({ error: 'Please provide the user ID, title, and message content' });
        }

        const notification = await NotificationService.sendNotification(userId, title, message, type);
        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({ error: 'Could not send the alert' });
    }
};

// Flags a single entry as read
exports.markAsRead = async (req, res) => {
    try {
        const notificationId = req.params.id;
        const success = await NotificationService.markAsRead(notificationId);

        if (success) {
            res.status(200).json({ message: 'Alert seen' });
        } else {
            res.status(404).json({ error: 'Alert not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error updating alert status' });
    }
};

// Clears all unread badges for the user
exports.markAllAsRead = async (req, res) => {
    try {
        const userId = (req.user && req.user.id) ? req.user.id : ((req.body && req.body.userId) ? req.body.userId : '1');
        const success = await NotificationService.markAllAsRead(userId);

        if (success) {
            res.status(200).json({ message: 'All alerts cleared' });
        } else {
            res.status(404).json({ error: 'No unread alerts found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Permanently removes an alert from the list
exports.deleteNotification = async (req, res) => {
    try {
        const notificationId = req.params.id;
        const success = await NotificationService.deleteNotification(notificationId);

        if (success) {
            res.status(200).json({ message: 'Alert removed' });
        } else {
            res.status(404).json({ error: 'Alert not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete alert' });
    }
};
