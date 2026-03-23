const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const aiController = require('../controllers/aiController');

// All AI routes require authentication
router.use(authMiddleware);

// @route   POST /ai/chat
// @desc    Secure AI completion with user context
router.post('/chat', aiController.chatWithContext);

module.exports = router;
