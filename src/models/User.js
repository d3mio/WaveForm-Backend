const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: function() { return !this.googleId; }
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    callingName: {
        type: String,
        default: null,
        trim: true
    },
    backupEmail: {
        type: String,
        default: null,
        lowercase: true,
        trim: true
    },
    language: {
        type: String,
        default: 'English (US)',
        trim: true
    },
    preferences: {
        notificationsEnabled: {
            type: Boolean,
            default: true
        },
        sessionRemindersEnabled: {
            type: Boolean,
            default: true
        },
        healthDataSyncEnabled: {
            type: Boolean,
            default: true
        }
    },
    privacySettings: {
        profileVisibility: {
            type: String,
            default: 'Private'
        },
        dataSharing: {
            type: Boolean,
            default: true
        }
    },
    profilePicture: {
        type: String, // URL to the uploaded image
        default: null
    },
    points: {
        type: Number,
        default: 0
    },
    completedActivities: {
        type: [String],
        default: []
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
