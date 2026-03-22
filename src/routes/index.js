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

// Mount routes
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/devices', deviceRoutes);
router.use('/tdcs', tdcsRoutes);
router.use('/eeg', eegRoutes);

module.exports = router;
