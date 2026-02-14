const notificationService = require('../services/notificationService');

exports.getNotifications = (req, res) => {
    // Assuming auth middleware populated req.user
    const userId = req.user ? req.user.id : '1';
    const notifications = notificationService.getNotifications(userId);
    res.json(notifications);
};

exports.sendNotification = async (req, res) => {
    const { userId, title, message, type } = req.body;

    // In real app, validate input
    if (!userId || !title || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const notification = await notificationService.sendNotification(userId, title, message, type);
    res.status(201).json(notification);
};

exports.markAsRead = (req, res) => {
    const notificationId = req.params.id;
    const success = notificationService.markAsRead(notificationId);

    if (success) {
        res.json({ message: 'Notification marked as read' });
    } else {
        res.status(404).json({ error: 'Notification not found' });
    }
};
