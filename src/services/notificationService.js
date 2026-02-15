const Notification = require('../models/Notification');

/**
 * NotificationService
 * 
 * This service handles the business logic for managing notifications in the backend.
 * It interfaces with the MongoDB database via the Notification model.
 */
class NotificationService {
    constructor() {
        this.subscribers = new Map(); // userId -> pushToken
    }

    /**
     * Send a notification to a specific user and save it to DB
     * @param {string} userId - The ID of the user
     * @param {string} title - Notification title
     * @param {string} message - Notification body
     * @param {string} type - 'info' | 'warning' | 'success' | 'error' | 'neutral'
     */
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

            // Send Push Notification if user has a token
            if (this.subscribers.has(userId)) {
                const token = this.subscribers.get(userId);
                await this.sendPushToDevice(token, title, message);
            }

            console.log(`[NotificationService] Sent to ${userId}: ${title}`);
            return notification;
        } catch (error) {
            console.error('[NotificationService] Error creating notification:', error);
            throw error;
        }
    }

    /**
     * Simulate sending a push notification via Expo/FCM
     */
    async sendPushToDevice(token, title, body) {
        // Implementation for Expo Push API or Firebase
        // await fetch('https://exp.host/--/api/v2/push/send', { ... })
        console.log(`[Push] Sending to ${token}: ${title} - ${body}`);
    }

    /**
     * Get all notifications for a user, sorted by date
     */
    async getNotifications(userId) {
        try {
            const notifications = await Notification.find({ userId })
                .sort({ createdAt: -1 });

            // Check if any 'new' notifications are older than 24 hours, move to 'earlier'
            // This logic could be moved to a cron job, but for now we can do it on fetch if needed
            // or just rely on the client to categorize based on date. 
            // For simplicity, let's return them as date sorted.

            return notifications;
        } catch (error) {
            console.error('[NotificationService] Error fetching notifications:', error);
            throw error;
        }
    }

    /**
     * Mark a notification as read
     */
    async markAsRead(notificationId) {
        try {
            const notification = await Notification.findByIdAndUpdate(
                notificationId,
                { isRead: true },
                { new: true }
            );
            return !!notification;
        } catch (error) {
            console.error('[NotificationService] Error marking as read:', error);
            return false;
        }
    }

    /**
     * Mark ALL notifications as read for a user
     */
    async markAllAsRead(userId) {
        try {
            await Notification.updateMany(
                { userId, isRead: false },
                { isRead: true }
            );
            return true;
        } catch (error) {
            console.error('[NotificationService] Error marking all as read:', error);
            return false;
        }
    }

    /**
     * Delete a notification
     */
    async deleteNotification(notificationId) {
        try {
            const result = await Notification.findByIdAndDelete(notificationId);
            return !!result;
        } catch (error) {
            console.error('[NotificationService] Error deleting notification:', error);
            return false;
        }
    }
}

module.exports = new NotificationService();
