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
