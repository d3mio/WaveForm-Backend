const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Static Files
app.use('/sounds', express.static(path.join(__dirname, '../public/sounds')));

// Routes
app.use('/api/sounds', require('./routes/sound'));

app.get('/', (req, res) => {
    res.send('API is running...');
});

module.exports = app;
