const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Sound = require('../models/Sound');
const connectDB = require('../config/database');

// Load environment variables
dotenv.config({ path: '../../.env' }); // Adjust path if needed

const seedSounds = async () => {
    try {
        await connectDB();

        // Clear existing sounds
        await Sound.deleteMany();
        console.log('Sounds cleared...');

        const sounds = [
            {
                title: 'Adarei Uthuranna',
                category: 'Sinhala',
                artist: 'Pasindu Gangadara',
                url: '/uploads/sounds/sinhala/adarei.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'wisithuru Mal',
                category: 'Sinhala',
                artist: 'Yuki Nawarathna',
                url: '/uploads/sounds/sinhala/wisithuru.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '3:37',
                isPremium: false,
            },
            {
                title: 'English Song 1',
                category: 'English',
                artist: 'WaveForm Artist',
                url: '/uploads/sounds/english/song1.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '3:20',
                isPremium: false,
            },
            {
                title: 'Calm Piano',
                category: 'Music',
                artist: 'WaveForm Music',
                url: '/sounds/music/piano.mp3',
                image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '05:00',
                isPremium: false,
            },
        ];

        await Sound.insertMany(sounds);
        console.log('Sounds seeded successfully!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedSounds();
