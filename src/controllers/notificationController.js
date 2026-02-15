const NotificationService = require('../services/notificationService');

exports.getNotifications = async (req, res) => {
    try {
        // Assuming auth middleware populated req.user
        // If no user is attached (e.g. dev mode), fallback to a test ID or error
        const userId = req.user ? req.user.id : req.query.userId || '1';

        const notifications = await NotificationService.getNotifications(userId);
        res.status(200).json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
};

exports.sendNotification = async (req, res) => {
    try {
        const { userId, title, message, type } = req.body;

        if (!userId || !title || !message) {
            return res.status(400).json({ error: 'Missing required fields: userId, title, message' });
        }

        const notification = await NotificationService.sendNotification(userId, title, message, type);
        res.status(201).json(notification);
    } catch (error) {
        console.error('Error sending notification:', error);
        res.status(500).json({ error: 'Failed to send notification' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const notificationId = req.params.id;
        const success = await NotificationService.markAsRead(notificationId);

        if (success) {
            res.status(200).json({ message: 'Notification marked as read' });
        } else {
            res.status(404).json({ error: 'Notification not found' });
        }
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : req.body.userId || '1';
        const success = await NotificationService.markAllAsRead(userId);

        if (success) {
            res.status(200).json({ message: 'All notifications marked as read' });
        } else {
            res.status(404).json({ error: 'No notifications found or user not found' });
        }
    } catch (error) {
        console.error('Error marking all as read:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        const notificationId = req.params.id;
        const success = await NotificationService.deleteNotification(notificationId);

        if (success) {
            res.status(200).json({ message: 'Notification deleted' });
        } else {
            res.status(404).json({ error: 'Notification not found' });
        }
    } catch (error) {
        console.error('Error deleting notification:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
