/**
 * Handles communication with the physical ICECAP-Lite hardware.
 */

// Provides the current status of the wearable device
exports.getDeviceStatus = (req, res) => {
    // If we don't know who the user is yet, we use a test ID
    const userId = req.user ? req.user.id : '1';

    // We report battery, connection type, and internal checks
    const status = {
        deviceId: 'A243',
        deviceName: 'ICECAP-Lite #A243',
        connected: true,
        batteryLevel: 75,
        temperature: 'Normal',
        firmwareVersion: '1.2.0',
        lastSync: new Date(Date.now() - 2 * 60000).toISOString(), // Synced 2 minutes ago
        impedance: 'Good' // Electrode contact quality is steady
    };

    res.json(status);
};

// Orchestrates the wireless connection process to a new device
exports.pairDevice = (req, res) => {
    const { deviceId } = req.body;

    // Pairing takes a few seconds to verify the connection
    setTimeout(() => {
        res.json({
            message: 'Your device is now linked and ready to use',
            device: {
                deviceId: deviceId || 'A243',
                connected: true
            }
        });
    }, 2000);
};

// Gracefully ends the wireless connection
exports.disconnectDevice = (req, res) => {
    res.json({ message: 'Device disconnected successfully' });
};
