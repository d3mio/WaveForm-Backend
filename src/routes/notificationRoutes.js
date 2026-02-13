const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

/**
 * Get all notifications for user
 */
router.get('/', notificationController.getNotifications);

/**
 * Send a notification (for testing or admin)
 */
router.post('/send', notificationController.sendNotification);

/**
 * Mark notification as read
 */
router.put('/:id/read', notificationController.markAsRead);

module.exports = router;
