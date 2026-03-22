const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true // e.g., 'SAVE_SOUND', 'FOLLOW_USER', 'UPDATE_PROFILE'
    },
    targetId: {
        type: String, // ID of the sound or user involved
        default: null
    },
    description: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Activity', activitySchema);
