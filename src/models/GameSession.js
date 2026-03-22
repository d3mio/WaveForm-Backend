const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    gameName: {
        type: String,
        required: true,
        enum: ['blockBlast', 'mandalaArt', 'bubblePop', 'ballSort', 'gentleMatch']
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    },
    duration: {
        type: Number, // in seconds
        default: 0
    },
    score: {
        type: Number,
        default: 0
    },
    level: {
        type: Number
    },
    xpGained: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'abandoned'],
        default: 'active'
    },
    metadata: {
        type: Object,
        default: {}
    }
}, {
    timestamps: true
});

// Index for getting a user's session history
gameSessionSchema.index({ userId: 1, startTime: -1 });

module.exports = mongoose.model('GameSession', gameSessionSchema);
