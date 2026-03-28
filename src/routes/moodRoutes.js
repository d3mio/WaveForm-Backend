const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authMiddleware = require('../middleware/auth');
const moodController = require('../controllers/moodController');

// Ensure uploads/mood/voice directory exists
const uploadDir = 'uploads/mood/voice';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `mood_voice_${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({ storage: storage });

// All mood routes require authentication
router.use(authMiddleware);

// Historical Routes (Unified)
router.get('/history', moodController.getMoodHistory);
router.post('/save-simple', moodController.saveMood); // Keep JSON endpoint separate if needed

// Medical Record Endpoint for /mood/record (Multipart)
router.post('/record', upload.single('voiceNote'), async (req, res) => {
    try {
        const { moodValue, label, noteText } = req.body;
        const voicePath = req.file ? req.file.path : null;

        // Save to Database (Mocking saving to User for now)
        console.log(`[MoodRecord] ${req.user?._id || 'User'}: ${label} (${moodValue}), Notes: ${noteText}`);
        if (voicePath) console.log(`[MoodRecord] Voice Saved: ${voicePath}`);

        return res.status(200).json({
            success: true,
            message: 'Mood medical record saved successfully',
            data: {
                moodValue,
                label,
                voicePath
            }
        });
    } catch (err) {
        console.error('MoodRecord Error:', err);
        res.status(500).json({ success: false, message: 'Server error saving mood' });
    }
});

module.exports = router;
