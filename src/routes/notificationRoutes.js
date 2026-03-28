const router = require('express').Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

/**
 * Routes for the User Alerts and Notifications system.
 */

// Gets the list of all alerts for the user
router.get('/', notificationController.getNotifications);

// Triggers a new alert to be sent
router.post('/send', notificationController.sendNotification);

// Marks a single alert as read
router.put('/:id/read', notificationController.markAsRead);

// Marks all of a user's alerts as read
router.put('/read-all', notificationController.markAllAsRead);

// Deletes an alert from the user's history
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
