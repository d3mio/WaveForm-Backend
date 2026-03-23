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
                title: 'English Song 1',
                category: 'English',
                artist: 'Artist 1',
                url: '/sounds/english/english1.mp3',
                image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '3:00',
                isPremium: false,
            },
            {
                title: 'English Song 2',
                category: 'English',
                artist: 'Artist 2',
                url: '/sounds/english/english2.mp3',
                image: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '3:00',
                isPremium: false,
            },
            {
                title: 'A Thousand Years',
                category: 'English',
                artist: 'Christina Perri',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
                image: 'https://images.unsplash.com/photo-1514525253344-f814d0743b1a?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '4:45',
                isPremium: false,
            },
            {
                title: 'Make You Feel My Love',
                category: 'English',
                artist: 'Adele',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
                image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '3:32',
                isPremium: false,
            },
            {
                title: 'Fix You',
                category: 'English',
                artist: 'Coldplay',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
                image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '4:54',
                isPremium: false,
            },
            {
                title: 'Hallelujah',
                category: 'English',
                artist: 'Jeff Buckley',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
                image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '6:53',
                isPremium: false,
            },
            {
                title: 'Let It Be',
                category: 'English',
                artist: 'The Beatles',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
                image: 'https://images.unsplash.com/photo-1420133965216-102558f0003c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '4:03',
                isPremium: false,
            },
            {
                title: 'Rain',
                category: 'Nature',
                artist: 'Nature Sounds',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
                image: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '0:00',
                isPremium: false,
            },
            {
                title: 'Ocean Waves',
                category: 'Nature',
                artist: 'Nature Sounds',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
                image: 'https://images.unsplash.com/photo-1505118380757-91f5f45d8de4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '0:00',
                isPremium: false,
            },
            {
                title: 'Wind',
                category: 'Nature',
                artist: 'Nature Sounds',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3',
                image: 'https://images.unsplash.com/photo-1476231682828-37e571bc172f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '0:00',
                isPremium: false,
            },
            {
                title: 'Thunder',
                category: 'Nature',
                artist: 'Nature Sounds',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3',
                image: 'https://images.unsplash.com/photo-1605727281913-507ef2214671?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '0:00',
                isPremium: false,
            },
            {
                title: 'Forest Birds',
                category: 'Nature',
                artist: 'Nature Sounds',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3',
                image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
                duration: '0:00',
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
