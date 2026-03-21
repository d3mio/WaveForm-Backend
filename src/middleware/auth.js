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

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');

        // Add user from payload
        req.userId = decoded.userId;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

module.exports = authMiddleware;
