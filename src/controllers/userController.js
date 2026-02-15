
const userService = require('../services/userService');

class UserController {
    /**
     * Get user profile
     */
    getProfile(req, res) {
        // Assuming verifyToken middleware populates req.user
        const userId = req.user ? req.user.id : '1'; // Default to mock user '1' if no auth yet

        try {
            const user = userService.getUser(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            // Strip password
            const { password, ...userProfile } = user;
            res.json(userProfile);
        } catch (error) {
            console.error('getProfile error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    /**
     * Update user profile
     */
    updateProfile(req, res) {
        const userId = req.user ? req.user.id : '1';
        console.log(`[UserController] updateProfile for user ${userId} with body:`, req.body);
        const { firstName, lastName, preferredName, backupEmail, language } = req.body;

        try {
            const updatedUser = userService.updateProfile(userId, { firstName, lastName, preferredName, backupEmail, language });
            if (!updatedUser) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ message: 'Profile updated', user: updatedUser });
        } catch (error) {
            console.error('updateProfile error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    /**
     * Update specific settings section
     */
    updateSettings(req, res) {
        const userId = req.user ? req.user.id : '1';
        const { section, settings } = req.body; // section: 'notifications', 'healthData', 'preferences'

        if (!['notifications', 'healthData', 'preferences'].includes(section)) {
            return res.status(400).json({ error: 'Invalid settings section' });
        }

        try {
            const updatedUser = userService.updateSettings(userId, section, settings);
            if (!updatedUser) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ message: 'Settings updated', settings: updatedUser.settings });
        } catch (error) {
            console.error('updateSettings error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    /**
     * Upload User Avatar
     */
    uploadAvatar(req, res) {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Construct public URL (adjust based on your server config)
        // Assuming server serves 'uploads' folder statically at /uploads
        const avatarUrl = `/uploads/${req.file.filename}`;

        // TODO: Update user record in DB with this URL
        // const userId = req.user ? req.user.id : '1';
        // userService.updateAvatar(userId, avatarUrl);

        res.json({
            message: 'File uploaded successfully',
            avatarUrl: avatarUrl
        });
    }
}

module.exports = new UserController();
