const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');

console.log('--- WaveForm DB Test ---');
console.log('Connecting to:', process.env.MONGO_URI ? 'Atlas Cloud (URI detected)' : 'Localhost');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wave-form')
    .then(() => {
        console.log('\x1b[32m%s\x1b[0m', '✓ WaveForm DB Connected!');
        process.exit(0);
    })
    .catch(err => {
        console.error('\x1b[31m%s\x1b[0m', '✗ Connection Failed:', err.message);
        process.exit(1);
    });
