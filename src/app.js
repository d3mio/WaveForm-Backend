const express = require('express');
const cors    = require('cors');
const bodyParser = require('body-parser');
const fs      = require('fs');
const path    = require('path');

const app = express();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Routes
const apiRoutes = require('./routes/index');

app.use('/api', apiRoutes); // All endpoints now under /api (e.g. /api/auth/login, /api/me/profile)

// Default route
app.get('/', (req, res) => {
    res.send('ICECAP-Lite Backend is running!');
});

module.exports = app;
