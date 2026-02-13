const express = require('express');
const router = express.Router();

// Implemented Routes
const userRoutes = require('./userRoutes');
const notificationRoutes = require('./notificationRoutes');

// Placeholder Routes (Commented out until implemented)
// const authRoutes = require('./authRoutes'); 
// const deviceRoutes = require('./deviceRoutes');
// const moodRoutes = require('./moodRoutes');
// const tdcsRoutes = require('./tdcsRoutes');
// const activityRoutes = require('./activityRoutes');
// const aiRoutes = require('./aiRoutes');
// const eegRoutes = require('./eegRoutes');
// const libraryRoutes = require('./libraryRoutes');
// const socialRoutes = require('./socialRoutes');

// Mount routes
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);

// router.use('/auth', authRoutes);
// router.use('/devices', deviceRoutes);
// router.use('/mood', moodRoutes);
// router.use('/tdcs', tdcsRoutes);
// router.use('/activity', activityRoutes);
// router.use('/ai', aiRoutes);
// router.use('/eeg', eegRoutes);
// router.use('/library', libraryRoutes);
// router.use('/social', socialRoutes);

module.exports = router;
