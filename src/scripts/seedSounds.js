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
            // Sinhala Category
            { title: 'Sihina Lowe', category: 'Sinhala', artist: 'H.R. Jothipala', url: 'https://archive.org/download/hrjothipala/01.mp3', image: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&w=400&q=80', duration: '4:15' },
            { title: 'Oba ma hata', category: 'Sinhala', artist: 'T.M. Jayaratne', url: 'https://archive.org/download/tmj/02.mp3', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?auto=format&fit=crop&w=400&q=80', duration: '3:50' },
            { title: 'Nim Him Sewwa', category: 'Sinhala', artist: 'Pandit Amaradeva', url: 'https://archive.org/download/amaradeva/03.mp3', image: 'https://images.unsplash.com/photo-1514525253344-f814d0743b1a?auto=format&fit=crop&w=400&q=80', duration: '4:20' },
            { title: 'Mal Pipila', category: 'Sinhala', artist: 'Rookantha Goonatillake', url: 'https://archive.org/download/rookantha/04.mp3', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80', duration: '3:30' },
            { title: 'Meedum Gela', category: 'Sinhala', artist: 'Kasun Kalhara', url: 'https://archive.org/download/kasun/05.mp3', image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80', duration: '4:45' },

            // English Category
            { title: 'A Thousand Years', category: 'English', artist: 'Christina Perri', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', image: 'https://images.unsplash.com/photo-1505118380757-91f5f45d8de4?auto=format&fit=crop&w=400&q=80', duration: '4:45' },
            { title: 'Make You Feel My Love', category: 'English', artist: 'Adele', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80', duration: '3:32' },
            { title: 'Fix You', category: 'English', artist: 'Coldplay', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', image: 'https://images.unsplash.com/photo-1514525253344-f814d0743b1a?auto=format&fit=crop&w=400&q=80', duration: '4:54' },
            { title: 'Let It Be', category: 'English', artist: 'The Beatles', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', image: 'https://images.unsplash.com/photo-1420133965216-102558f0003c?auto=format&fit=crop&w=400&q=80', duration: '4:03' },
            { title: 'Rolling in the Deep', category: 'English', artist: 'Adele', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=400&q=80', duration: '3:48' },

            // Nature & Relaxing Category
            { title: 'Soft Rain', category: 'Nature', artist: 'Nature Sounds', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', image: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=400&q=80', duration: '10:00' },
            { title: 'Ocean Waves', category: 'Nature', artist: 'Waveform Originals', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', image: 'https://images.unsplash.com/photo-1471900699838-517c24371ec2?auto=format&fit=crop&w=400&q=80', duration: '15:20' },
            { title: 'Misty Mountains', category: 'Nature', artist: 'Nature Sounds', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-17.mp3', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80', duration: '12:45' },
            { title: 'Forest Night', category: 'Nature', artist: 'Night Ambience', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', image: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80', duration: '08:00' },
            { title: 'Thunderstorm', category: 'Nature', artist: 'Storm Watch', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', image: 'https://images.unsplash.com/photo-1605727281913-507ef2214671?auto=format&fit=crop&w=400&q=80', duration: '05:30' },
            { title: 'Mountain Stream', category: 'Nature', artist: 'Water Scapes', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218fHx8fHx8fHwxNjIyNjc0NTY4&ixlib=rb-1.2.1&q=80&w=400', duration: '15:00' },
            { title: 'Morning Birds', category: 'Nature', artist: 'Nature Sounds', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', image: 'https://images.unsplash.com/photo-1444464666168-49d633b867ad?auto=format&fit=crop&w=400&q=80', duration: '06:00' },
            { title: 'Wind in Pines', category: 'Nature', artist: 'Whispering Woods', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', image: 'https://images.unsplash.com/photo-1476231682828-37e571bc172f?auto=format&fit=crop&w=400&q=80', duration: '10:00' },

            // Other Specialized Categories
            { title: 'Binaural Focus', category: 'Binaural', artist: 'Waveform Originals', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', image: 'https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?auto=format&fit=crop&w=400&q=80', duration: '60:00' },
            { title: 'Zen Meditation', category: 'Meditation', artist: 'Waveform Originals', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=400&q=80', duration: '25:00' },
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
