const mongoose = require('mongoose');

const eegSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    },
    duration: {
        type: Number, // In seconds
        default: 0
    },
    quality: {
        type: Number, // Signal quality percentage 0-100
        default: 100
    },
    averageFrequency: {
        alpha: Number,
        beta: Number,
        theta: Number,
        gamma: Number,
        delta: Number
    },
    stressLevel: {
        type: Number, // Calculated stress level 0-10
        default: 5
    },
    focusScore: {
        type: Number, // Calculated focus score 0-100
        default: 70
    },
    rawPath: {
        type: String // Path to raw storage if applicable
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('EEGSession', eegSessionSchema);
