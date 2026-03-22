const Notification = require('../../models/Notification');

/**
 * Service to manage the delivery and storage of user alerts.
 */
class NotificationService {
    constructor() {
        // Keeps track of users who are currently online and eligible for instant push alerts
        this.subscribers = new Map();
    }

    // Sends a direct alert to the user and saves it to their history
    async sendNotification(userId, title, message, type = 'info') {
        try {
            const notification = await Notification.create({
                userId,
                title,
                message,
                type,
                category: 'new',
                isRead: false
            });

            // If the user is currently using the app, send an instant push message
            if (this.subscribers.has(userId)) {
                const token = this.subscribers.get(userId);
                await this.sendPushToDevice(token, title, message);
            }

            console.log(`[Notification] Sent to ${userId}: ${title}`);
            return notification;
        } catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }

    // Triggers a phone's built-in alert system (e.g. Firebase or Expo)
    async sendPushToDevice(token, title, body) {
        console.log(`[Push] Delivering to device ${token}: ${title}`);
    }

    // Fetches all saved alerts for the user, newest first
    async getNotifications(userId) {
        try {
            return await Notification.find({ userId }).sort({ createdAt: -1 });
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    }

    // Toggles a single alert to 'read' status
    async markAsRead(notificationId) {
        try {
            const notification = await Notification.findByIdAndUpdate(
                notificationId,
                { isRead: true },
                { new: true }
            );
            return !!notification;
        } catch (error) {
            console.error('Error marking as read:', error);
            return false;
        }
    }

    // Clears all unread badges for the user in one go
    async markAllAsRead(userId) {
        try {
            await Notification.updateMany(
                { userId, isRead: false },
                { isRead: true }
            );
            return true;
        } catch (error) {
            console.error('Error marking all as read:', error);
            return false;
        }
    }

    // Deletes an alert permanently
    async deleteNotification(notificationId) {
        try {
            const result = await Notification.findByIdAndDelete(notificationId);
            return !!result;
        } catch (error) {
            console.error('Error deleting notification:', error);
            return false;
        }
    }
}

module.exports = new NotificationService();
