const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
const apiRoutes = require('./routes/index');

app.use('/api', apiRoutes); // All endpoints now under /api (e.g. /api/auth/login, /api/me/profile)

// Default route
app.get('/', (req, res) => {
    res.send('ICECAP-Lite Backend is running!');
});

module.exports = app;

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(`[Unhandled Error] ${err.stack}`);
    res.status(500).json({
        message: 'An unexpected error occurred on the server',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});
