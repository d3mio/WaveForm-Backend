const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Get token from header
    const authHeader = req.header('Authorization');
    console.log(`[Auth Middleware] Authorization Header: ${authHeader ? 'Present' : 'Missing'}`);

    // Check if token exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('[Auth Middleware] No Bearer token found');
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // Extract token
        const token = authHeader.split(' ')[1];

        // Bypass for development mock tokens
        if (token === 'mock-dev-token' || token === 'mock-google-token') {
            console.log(`[Auth Middleware] Development Bypass for ${token}`);
            req.userId = 'mock-user-id';
            return next();
        }

        // Verify token
        const secret = process.env.JWT_SECRET || 'waveform-super-secret-key';
        const decoded = jwt.verify(token, secret);

        // Add user from payload
        req.userId = decoded.userId;
        next();
    } catch (err) {
        console.error(`[Auth Middleware] JWT Error: ${err.message}`);
        res.status(401).json({ message: 'Token is not valid' });
    }
};

module.exports = authMiddleware;
