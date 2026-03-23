const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    gameName: {
        type: String,
        required: true,
        enum: ['blockBlast', 'mandalaArt', 'bubblePop', 'ballSort', 'gentleMatch', 'global']
    },
    achievementId: {
        type: String,
        required: true // e.g., 'FIRST_WIN', 'LEVEL_10', 'COMBO_5'
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    unlockedAt: {
        type: Date,
        default: Date.now
    },
    metadata: {
        type: Object,
        default: {}
    }
}, {
    timestamps: true
});

// Unique index to prevent duplicate achievements for the same user/game
achievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

module.exports = mongoose.model('Achievement', achievementSchema);
