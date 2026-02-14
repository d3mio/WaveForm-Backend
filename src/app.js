const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Mock Authentication Middleware
const authMiddleware = require('./middleware/authentication');
app.use(authMiddleware);

// Routes
const routes = require('./routes/index');


app.use('/api', routes); // Mount routes at /api, so /api/users/profile becomes /api/users/profile

// Default route for debugging
app.get('/', (req, res) => {
    res.send('ICECAP-Lite Backend is running!');
});

module.exports = app;
