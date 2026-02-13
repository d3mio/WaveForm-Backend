
/**
 * NotificationService
 * 
 * This service handles the business logic for managing notifications in the backend.
 * In a production environment, this would interface with a database (e.g., MongoDB, PostgreSQL)
 * and a Push Notification provider (e.g., Firebase Cloud Messaging, Expo Push API).
 */

class NotificationService {
    constructor() {
        // In-memory store for demonstration (would be Database model in real app)
        this.notifications = [];
        this.subscribers = new Map(); // userId -> pushToken
    }

    /**
     * Send a notification to a specific user
     * @param {string} userId - The ID of the user
     * @param {string} title - Notification title
     * @param {string} message - Notification body
     * @param {string} type - 'info' | 'warning' | 'success'
     */
    async sendNotification(userId, title, message, type = 'info') {
        const notification = {
            id: Date.now().toString(),
            userId,
            title,
            message,
            type,
            timestamp: new Date(),
            read: false,
            category: 'new'
        };

        // Save to database
        this.notifications.push(notification);

        // Send Push Notification if user has a token
        if (this.subscribers.has(userId)) {
            const token = this.subscribers.get(userId);
            await this.sendPushToDevice(token, title, message);
        }

        console.log(`[NotificationService] Sent to ${userId}: ${title}`);
        return notification;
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
     * Get all notifications for a user
     */
    getNotifications(userId) {
        return this.notifications
            .filter(n => n.userId === userId)
            .sort((a, b) => b.timestamp - a.timestamp);
    }

    /**
     * Mark a notification as read
     */
    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            return true;
        }
        return false;
    }

    // --- Specific Use Cases ---

    /**
     * Triggered when a device connects
     */
    onDeviceConnected(userId, deviceId) {
        return this.sendNotification(
            userId,
            "Device Connected",
            `ICECAP-Lite ${deviceId} is now connected.`,
            "success"
        );
    }

    /**
     * Triggered when a device disconnects
     */
    onDeviceDisconnected(userId) {
        return this.sendNotification(
            userId,
            "Device Disconnected",
            "Your device connection was lost.",
            "warning"
        );
    }

    /**
     * Triggered by a cron job or scheduler for daily mood check
     */
    scheduleMoodCheck(userId) {
        return this.sendNotification(
            userId,
            "Time for Mood Check",
            "How are you feeling today? value your mental health.",
            "info"
        );
    }

    /**
     * Triggered when a session is completed
     */
    onSessionCompleted(userId, sessionType) {
        return this.sendNotification(
            userId,
            "Session Completed",
            `You completed a ${sessionType} session. Great job!`,
            "success"
        );
    }

    /**
     * Check for broken streaks
     */
    checkStreak(userId, lastLoginDate) {
        const today = new Date();
        const diffDays = Math.floor((today - lastLoginDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return this.sendNotification(
                userId,
                "Keep your streak!",
                "You're on a roll! Log in today to maintain your streak.",
                "info"
            );
        } else if (diffDays > 1) {
            return this.sendNotification(
                userId,
                "Streak Broken",
                "You missed a day, but don't worry! Start a new streak today.",
                "warning"
            );
        }
    }
}

module.exports = new NotificationService();
