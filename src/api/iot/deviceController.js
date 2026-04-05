const Device = require('../../models/Device');

/**
 * Handles communication and management for the wearable hardware.
 */

// Provides the current status of the wearable device from the database
exports.getDeviceStatus = async (req, res) => {
    const userId = req.userId || (req.user && req.user.id);

    if (!userId) {
        return res.status(401).json({ error: 'User must be logged in' });
    }

    try {
        let device = await Device.findOne({ userId });

        if (!device) {
            // Return default "no device linked" state
            return res.json({
                connected: false,
                message: 'No device linked to this account'
            });
        }

        res.json({
            deviceId: device.deviceId,
            deviceName: device.deviceName,
            connected: device.status === 'online',
            batteryLevel: device.batteryLevel,
            firmwareVersion: device.firmwareVersion,
            lastSync: device.lastSync,
            status: device.status
        });
    } catch (error) {
        console.error('getDeviceStatus error:', error);
        res.status(500).json({ error: 'Internal system error' });
    }
};

// Pairs a new device by saving it to the database
exports.pairDevice = async (req, res) => {
    const userId = req.userId || (req.user && req.user.id);
    const { deviceId, deviceName } = req.body;

    if (!userId) {
        return res.status(401).json({ error: 'User certification required for pairing' });
    }

    if (!deviceId) {
        return res.status(400).json({ error: 'Device ID is required' });
    }

    try {
        // 1. Clear any old devices linked to this user for a fresh pair
        await Device.deleteMany({ userId });

        // 2. Try to find if this exact device is already registered by ANY user
        let device = await Device.findOne({ deviceId });

        if (device) {
            // Already exists - update ownership and status
            device.userId = userId;
            device.deviceName = deviceName || device.deviceName;
            device.status = 'online';
            device.lastSync = new Date();
            await device.save();
        } else {
            // New device - create it
            device = await Device.create({
                userId,
                deviceId,
                deviceName: deviceName || 'ICECAP-Lite wearable',
                status: 'online'
            });
        }

        res.json({
            message: 'Your device is now linked and ready to use',
            device
        });
    } catch (error) {
        console.error('pairDevice error:', error);
        res.status(500).json({ 
            error: 'Failed to link device', 
            details: process.env.NODE_ENV === 'development' ? error.message : undefined 
        });
    }
};

// Gracefully ends the wireless connection by updating status
exports.disconnectDevice = async (req, res) => {
    const userId = req.userId || (req.user && req.user.id);

    try {
        const device = await Device.findOne({ userId });
        if (device) {
            device.status = 'offline';
            await device.save();
        }
        res.json({ message: 'Device disconnected successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Disconnect failed' });
    }
};
