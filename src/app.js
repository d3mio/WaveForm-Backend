const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Simple Request Logger
app.use((req, res, next) => {
    console.log(`[HTTP] ${req.method} ${req.url}`);
    next();
});

// Routes
const apiRoutes = require('./routes/index');

app.use('/api', apiRoutes); // All endpoints now under /api (e.g. /api/auth/login, /api/me/profile)

// Default route
app.get('/', (req, res) => {
    res.send('ICECAP-Lite Backend is running!');
});

module.exports = app;
