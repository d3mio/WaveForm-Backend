const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

/**
 * @route GET /api/notifications
 * @desc Get all notifications for user
 * @access Private
 */
router.get('/', notificationController.getNotifications);

/**
 * @route POST /api/notifications/send
 * @desc Create a new notification (for testing or admin)
 * @access Private/Admin
 */
router.post('/send', notificationController.sendNotification);

/**
 * @route PUT /api/notifications/:id/read
 * @desc Mark a notification as read
 * @access Private
 */
router.put('/:id/read', notificationController.markAsRead);

/**
 * @route PUT /api/notifications/read-all
 * @desc Mark all notifications as read for the user
 * @access Private
 */
router.put('/read-all', notificationController.markAllAsRead);

/**
 * @route DELETE /api/notifications/:id
 * @desc Delete a notification
 * @access Private
 */
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
