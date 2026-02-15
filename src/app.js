const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Routes are mounted directly below
const authRoutes = require('./routes/auth');
const meRoutes = require('./routes/me');

app.use('/auth', authRoutes);
app.use('/me', meRoutes);

// Default route
app.get('/', (req, res) => {
    res.send('ICECAP-Lite Backend is running!');
});

module.exports = app;
