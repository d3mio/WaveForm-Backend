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
                title: 'Rain',
                category: 'Nature',
                url: '/sounds/nature/rain.mp3',
                image: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '10:00',
                isPremium: false,
            },
            {
                title: 'Ocean',
                category: 'Nature',
                url: '/sounds/nature/ocean.mp3',
                image: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '15:00',
                isPremium: false,
            },
            {
                title: 'Forest',
                category: 'Nature',
                url: '/sounds/nature/forest.mp3',
                image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '12:00',
                isPremium: true,
            },
            {
                title: 'Piano',
                category: 'Music',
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
