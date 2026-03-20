require('dotenv').config();
const app            = require('./app');
const connectDB      = require('./config/database');
const btStreamService = require('./services/eeg/btStreamService');

const PORT = process.env.PORT || 5001;

// Connect to Database
connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    // Try to auto-connect to paired WaveForm-EEG Bluetooth device
    btStreamService.autoConnect().then(path => {
        if (path) {
            console.log(`[BT Stream] Auto-connected via Bluetooth: ${path}`);
        } else {
            console.log('[BT Stream] No paired Bluetooth EEG device found. Skipping BT auto-connect.');
        }
    }).catch(err => {
        console.warn('[BT Stream] BT auto-connect failed:', err.message);
    });
});
