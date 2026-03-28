const express = require('express');
const router = express.Router();

// Implemented Routes
const authRoutes = require('./auth');
const profileRoutes = require('./profileRoutes');
const userRoutes = require('./userRoutes');
const notificationRoutes = require('./notificationRoutes');
const deviceRoutes = require('./deviceRoutes');
const tdcsRoutes = require('./tdcsRoutes');
const eegRoutes = require('./eegRoutes');
const gameRoutes = require('./gameRoutes');
const soundRoutes = require('./sound');
const moodRoutes = require('./moodRoutes');
const statsRoutes = require('./statsRoutes');
const libraryRoutes = require('./libraryRoutes');
const socialRoutes = require('./socialRoutes');
const activityRoutes = require('./activityRoutes');
const healthRoutes = require('./health');

// Mount routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/devices', deviceRoutes);
router.use('/tdcs', tdcsRoutes);
router.use('/eeg', eegRoutes);
router.use('/games', gameRoutes);
router.use('/sounds', soundRoutes);
router.use('/mood', moodRoutes);
router.use('/stats', statsRoutes);
router.use('/library', libraryRoutes);
router.use('/social', socialRoutes);
router.use('/activities', activityRoutes);

module.exports = router;
