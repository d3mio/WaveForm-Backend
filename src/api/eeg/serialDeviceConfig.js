/**
 * Configuration for the USB-C connected IoT prototype.
 */
module.exports = {
    // The baud rate of the ESP32/IoT device (default is usually 115200 for ESP boards)
    BAUD_RATE: 115200,

    // If you know exactly the serial path (e.g. '/dev/tty.SLAB_USBtoUART'), you can set it here.
    // If left empty, the service will try to auto-detect a connected serial port.
    PORT_PATH: process.env.SERIAL_PORT || null,

    // How often to attempt reconnecting if the device is unplugged (in ms)
    RECONNECT_INTERVAL: 5000
};
