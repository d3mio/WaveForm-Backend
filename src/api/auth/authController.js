const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Regex for standard email validation
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper to generate JWT
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET || 'your_jwt_secret_key', {
        expiresIn: '7d'
    });
};

/**
 * Handles user authentication, registration, and Google Sign-In with 
 * enhanced validation and profile synchronization.
 */
const authController = {
    // Register new user
    async signup(req, res) {
        try {
            const { fullName, email, password } = req.body;

            // 1. Validate Input
            if (!fullName || !email || !password) {
                return res.status(400).json({ message: 'All fields (Name, Email, Password) are required' });
            }

            // 2. Validate Email Format
            if (!EMAIL_REGEX.test(email)) {
                return res.status(400).json({ message: 'Please provide a valid email address' });
            }

            if (password.length < 6) {
                return res.status(400).json({ message: 'Password must be at least 6 characters' });
            }

            // 3. Check for existing user
            const existingUser = await User.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                return res.status(409).json({ message: 'This email is already registered. Please login instead.' });
            }

            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);

            const newUser = new User({
                fullName,
                email: email.toLowerCase(),
                passwordHash,
                callingName: null
            });

            const savedUser = await newUser.save();
            const token = generateToken(savedUser._id);

            res.status(201).json({
                token,
                user: {
                    id: savedUser._id,
                    fullName: savedUser.fullName,
                    email: savedUser.email
                }
            });
        } catch (err) {
            console.error('Signup Exception:', err);
            res.status(500).json({ message: 'An unexpected system error occurred during registration. Please try again later.' });
        }
    },

    // Authenticate user & get token
    async login(req, res) {
        try {
            const { email, password, updateName } = req.body; // updateName: Optional { firstName, lastName }

            if (!email || !password) {
                return res.status(400).json({ message: 'Email and password are required' });
            }

            // Validate Email Format
            if (!EMAIL_REGEX.test(email)) {
                return res.status(400).json({ message: 'Invalid email format' });
            }

            const user = await User.findOne({ email: email.toLowerCase() });
            if (!user) {
                return res.status(400).json({ message: 'User not found. Please sign up.' });
            }

            const isMatch = await bcrypt.compare(password, user.passwordHash);
            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            // 4. Update Name if requested (First Name + Last Name)
            if (updateName && (updateName.firstName || updateName.lastName)) {
                user.fullName = `${updateName.firstName || ''} ${updateName.lastName || ''}`.trim();
                await user.save();
            }

            const token = generateToken(user._id);

            res.json({
                token,
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    needProfileUpdate: !user.fullName || user.fullName === 'Guest User'
                }
            });
        } catch (err) {
            console.error('Login Exception:', err);
            res.status(500).json({ message: 'Server login failed. Check your connection.' });
        }
    },

    // Authenticate with Google
    async googleLogin(req, res) {
        try {
            const { idToken } = req.body;

            if (!idToken) {
                return res.status(400).json({ message: 'Google ID Token is required' });
            }

            let payload;
            try {
                const ticket = await client.verifyIdToken({
                    idToken,
                    audience: [
                        '539813770602-g7n36fvogsn56psg7ind6bk7emop88vk.apps.googleusercontent.com', 
                        '539813770602-jshpf1ltm88rqgpm02maevptdrp6mgpv.apps.googleusercontent.com', 
                        '539813770602-63k78eqscqi1r3e24rbb2fvsm2j4e4j8.apps.googleusercontent.com', 
                    ]
                });
                payload = ticket.getPayload();
            } catch (verifyError) {
                console.error("Google Token Exception:", verifyError);
                return res.status(401).json({ message: 'Google verification failed' });
            }

            const { sub: googleId, email, name: fullName, picture: profilePicture } = payload;

            let user = await User.findOne({ 
                $or: [
                    { googleId },
                    { email: email.toLowerCase() }
                ] 
            });

            if (user) {
                if (!user.googleId) {
                    user.googleId = googleId;
                }
                // Auto-sync Google Profile photo if missing
                if (!user.profilePicture) user.profilePicture = profilePicture;
                await user.save();
            } else {
                user = new User({
                    fullName,
                    email: email.toLowerCase(),
                    googleId,
                    profilePicture,
                    callingName: null
                });
                await user.save();
            }

            const token = generateToken(user._id);

            res.json({
                token,
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    profilePicture: user.profilePicture
                }
            });
        } catch (err) {
            console.error('Google Auth Exception:', err);
            res.status(500).json({ message: 'Critical error during Google synchronization' });
        }
    }
};

module.exports = authController;
