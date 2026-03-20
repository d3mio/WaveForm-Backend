const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wave-form');
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error("MongoDB Connection Failed:", err.message);
        console.warn("Continuing without database. Some history/auth features will not work.");
        // process.exit(1);
    }
};

module.exports = connectDB;
