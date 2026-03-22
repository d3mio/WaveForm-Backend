const mongoose = require('mongoose');

const connectDB = async (retryCount = 0) => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wave-form', {
            // Updated configuration for robustness
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
            socketTimeoutMS: 45000,         // Close sockets after 45s of inactivity
        });
        
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        
        // Handle post-connection errors
        mongoose.connection.on('error', err => {
            console.error(`MongoDB persistent error: ${err.message}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB connection lost. Attempting to reconnect...');
        });

    } catch (err) {
<<<<<<< HEAD
        console.error(`MongoDB Connection Failed (Try ${retryCount + 1}):`, err.message);
        
        if (retryCount < 5) {
            console.log('Retrying in 5 seconds...');
            setTimeout(() => connectDB(retryCount + 1), 5000);
        } else {
            console.warn("MongoDB setup permanently failed. Running in partial mode (no history).");
        }
=======
        console.error('MongoDB Connection Error:', err.message);
        console.log('Server will continue running without database...');
>>>>>>> b1f41c52f0a03c74021762c1aa39036526726bcf
    }
};

module.exports = connectDB;
