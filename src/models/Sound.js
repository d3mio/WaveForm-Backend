const mongoose = require('mongoose');

const SoundSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true, // e.g., 'Nature', 'Music', 'Binaural'
    },
    url: {
        type: String,
        required: true, // Path to the file, e.g., '/sounds/nature/rain.mp3'
    },
    image: {
        type: String, // URL to an image or icon
    },
    duration: {
        type: String, // e.g., '3:45'
    },
    isPremium: {
        type: Boolean,
        default: false,
    },
});

module.exports = mongoose.model('Sound', SoundSchema);
