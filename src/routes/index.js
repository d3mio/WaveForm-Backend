const express = require('express');
const router = express.Router();

/**
 * Root Index Router (Bridge between legacy App.js and new Modular API)
 * All features are now organized into src/api/ folders.
 */

// Module-Based Imports
const authRoutes = require('../api/auth/auth');
const userRoutes = require('../api/user/userRoutes');
const profileRoutes = require('../api/user/profileRoutes');
const notificationRoutes = require('../api/notifications/notificationRoutes');
const iotRoutes = require('../api/iot/deviceRoutes');
const tdcsRoutes = require('../api/tdcs/tdcsRoutes');
const eegRoutes = require('../api/eeg/eegRoutes');
const gameRoutes = require('../api/games/gameRoutes');
const soundRoutes = require('../api/wellness/sound');
const moodRoutes = require('../api/mood/moodRoutes');
const statsRoutes = require('../api/activities/statsRoutes');
const libraryRoutes = require('../api/library/libraryRoutes');
const socialRoutes = require('../api/social/socialRoutes');
const activityRoutes = require('../api/activities/activityRoutes');
const healthRoutes = require('../api/wellness/health');
const aiRoutes = require('../api/mood/aiRoute');

// Mounting Feature Modules
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/devices', iotRoutes);
router.use('/tdcs', tdcsRoutes);
router.use('/eeg', eegRoutes);
router.use('/games', gameRoutes);
router.use('/sounds', soundRoutes);
router.use('/mood', moodRoutes);
router.use('/stats', statsRoutes);
router.use('/library', libraryRoutes);
router.use('/social', socialRoutes);
router.use('/activities', activityRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
