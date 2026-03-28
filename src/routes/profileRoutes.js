const express = require('express');
const router = express.Router();

// Example route for profile
router.get('/', (req, res) => {
    res.send('Profile route is working');
});

module.exports = router;