require('dotenv').config();
const http = require('http');
const app = require('./app');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Optional: Setup Socket.io if needed later
// const io = require('socket.io')(server);

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');

// Server configuration
const PORT = process.env.PORT || 5000;

// Create HTTP Server
const server = http.createServer(app);

// Connect to Database
// Connect to Database (Optional)
connectDB().catch(err => console.error("DB Connection Failed:", err));

// Start server immediately
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Handle graceful shutdown if needed
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
});
