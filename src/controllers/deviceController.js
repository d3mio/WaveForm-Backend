exports.getDeviceStatus = (req, res) => {
    // Mock user ID from auth
    const userId = req.user ? req.user.id : '1';

    // Mock device status response
    const status = {
        deviceId: 'A243',
        deviceName: 'ICECAP-Lite #A243',
        connected: true,
        batteryLevel: 75,
        temperature: 'Normal',
        firmwareVersion: '1.2.0',
        lastSync: new Date(Date.now() - 2 * 60000).toISOString(), // 2 mins ago
        impedance: 'Good'
    };

    res.json(status);
};

exports.pairDevice = (req, res) => {
    const { deviceId } = req.body;

    // Simulate pairing process
    setTimeout(() => {
        res.json({
            message: 'Device paired successfully',
            device: {
                deviceId: deviceId || 'A243',
                connected: true
            }
        });
    }, 2000);
};

exports.disconnectDevice = (req, res) => {
    res.json({ message: 'Device disconnected' });
};
