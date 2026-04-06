const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    mood: {
        type: String,
        required: true,
        enum: ['Terrible', 'Bad', 'Okay', 'Good', 'Great']
    },
    score: {
        type: Number, // 1-10
        min: 1,
        max: 10
    },
    note: {
        type: String,
        trim: true,
        default: ''
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Mood', moodSchema);
