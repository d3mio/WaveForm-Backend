const bcrypt = require('bcryptjs');
const User = require('../../models/User');
const tokenService = require('./tokenService');

/**
 * Service for handling user authentication (signup/login).
 */
class AuthService {
    /**
     * Registers a new user.
     * @param {string} fullName - The user's full name.
     * @param {string} email - The user's email address.
     * @param {string} password - The user's plain-text password.
     * @returns {Promise<Object>} The registered user and their JWT.
     */
    async signup(fullName, email, password) {
        try {
            // Check if user already exists
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                throw new Error('User with this email already exists.');
            }

            // Hash the password
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);

            // Create new user
            const newUser = new User({
                fullName,
                email,
                passwordHash,
            });

            await newUser.save();

            // Generate token
            const token = tokenService.generateToken(newUser._id);

            return { token, user: newUser };
        } catch (error) {
            console.error('Signup Service Error:', error.message);
            throw error;
        }
    }

    /**
     * Authenticates a user with email and password.
     * @param {string} email - The user's email address.
     * @param {string} password - The user's plain-text password.
     * @returns {Promise<Object>} The authenticated user and their JWT.
     */
    async login(email, password) {
        try {
            const user = await User.findOne({ email });
            if (!user) {
                throw new Error('Invalid email or password.');
            }

            // Verify password
            const isMatch = await bcrypt.compare(password, user.passwordHash);
            if (!isMatch) {
                throw new Error('Invalid email or password.');
            }

            // Generate token
            const token = tokenService.generateToken(user._id);

            return { token, user };
        } catch (error) {
            console.error('Login Service Error:', error.message);
            throw error;
        }
    }
}

module.exports = new AuthService();
