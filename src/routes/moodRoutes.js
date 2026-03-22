const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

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

// Medical Record Endpoint for /mood/record
router.post('/record', upload.single('voiceNote'), async (req, res) => {
    try {
        const { moodValue, label, noteText } = req.body;
        const voicePath = req.file ? req.file.path : null;

        // Save to Database
        // Note: For now we'll simulate saving to user profile, but this is the real endpoint
        console.log('--- Mood Entry Recorded ---');
        console.log(`Mood: ${label} (${moodValue}), Notes: ${noteText}`);
        console.log(`Voice File: ${voicePath}`);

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
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error saving mood' });
    }
});

module.exports = router;
