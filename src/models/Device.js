const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    deviceId: {
        type: String,
        required: true,
        unique: true
    },
    deviceName: {
        type: String,
        default: 'ICECAP-Lite Wearable'
    },
    model: {
        type: String,
        default: 'ICECAP-Lite v1'
    },
    firmwareVersion: {
        type: String,
        default: '1.0.0'
    },
    lastSync: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['online', 'offline', 'low_battery'],
        default: 'online'
    },
    batteryLevel: {
        type: Number,
        default: 100
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Device', deviceSchema);
