const express = require('express');
const router = express.Router();

// Implemented Routes
const authRoutes = require('./auth');
const meRoutes = require('./me');
const userRoutes = require('./userRoutes');
const notificationRoutes = require('./notificationRoutes');
const deviceRoutes = require('./deviceRoutes');
const tdcsRoutes = require('./tdcsRoutes');
const eegRoutes = require('./eegRoutes');

const journalRoutes = require('./journalRoutes');
const moodRoutes = require('./moodRoutes');

// Mount routes
const authMiddleware = require('../middleware/auth');

router.use('/auth', authRoutes);
router.use('/me', meRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/devices', deviceRoutes);
router.use('/tdcs', tdcsRoutes);
router.use('/eeg', eegRoutes);
router.use('/journal', authMiddleware, journalRoutes);
router.use('/mood', moodRoutes);

module.exports = router;
