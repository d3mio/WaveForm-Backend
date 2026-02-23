const mongoose = require('mongoose');

const tdcsSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    mode: {
        type: String,
        enum: ['Flow', 'Focus', 'Calm', 'Recovery'],
        default: 'Flow'
    },
    intensity: {
        type: Number, // Current in mA
        default: 1.0,
        min: 0,
        max: 2.0
    },
    duration: {
        type: Number, // Minutes
        default: 20
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['completed', 'interrupted', 'scheduled'],
        default: 'completed'
    },
    notes: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('TDCSSession', tdcsSessionSchema);
