const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// @route   GET /api/health
// @desc    Backend & Database Status Check
router.get('/', (req, res) => {
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
    
    res.json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        database: dbStatus,
        version: '1.0.0'
    });
});

module.exports = router;
