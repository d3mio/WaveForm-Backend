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
                title: 'Song 1',
                category: 'Sinhala',
                artist: 'Artist 1',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 2',
                category: 'Sinhala',
                artist: 'Artist 2',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 3',
                category: 'Sinhala',
                artist: 'Artist 3',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 4',
                category: 'Sinhala',
                artist: 'Artist 4',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 5',
                category: 'Sinhala',
                artist: 'Artist 5',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 1',
                category: 'English',
                artist: 'Artist 1',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 2',
                category: 'English',
                artist: 'Artist 2',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 3',
                category: 'English',
                artist: 'Artist 3',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 4',
                category: 'English',
                artist: 'Artist 4',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
                isPremium: false,
            },
            {
                title: 'Song 5',
                category: 'English',
                artist: 'Artist 5',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
                image: 'https://via.placeholder.com/150',
                duration: '1:00',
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
