const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'waveform-super-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Service for managing JSON Web Tokens (JWT).
 */
class TokenService {
    /**
     * Generates a JWT for a user.
     * @param {string} userId - The user ID to include in the payload.
     * @returns {string} The generated JWT.
     */
    generateToken(userId) {
        return jwt.sign({ userId }, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });
    }

    /**
     * Verifies a JWT and returns the decoded payload.
     * @param {string} token - The token to verify.
     * @returns {Object|null} The decoded payload or null if invalid.
     */
    verifyToken(token) {
        try {
            return jwt.verify(token, JWT_SECRET);
        } catch (error) {
            console.error('JWT Verification Error:', error.message);
            return null;
        }
    }
}

module.exports = new TokenService();
