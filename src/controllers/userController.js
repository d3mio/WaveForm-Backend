const userService = require('../services/userService');

/**
 * Handles account and profile management for users.
 */
class UserController {

    // Retrieves the current user's profile details
    getProfile(req, res) {
        // We use a default user ID '1' if the session isn't fully established
        const userId = req.user ? req.user.id : '1';

        try {
            const user = userService.getUser(userId);
            if (!user) {
                return res.status(404).json({ error: 'User profil not found' });
            }

            // Remove the password before sending the profile to the frontend
            const { password, ...userProfile } = user;
            res.json(userProfile);
        } catch (error) {
            console.error('getProfile error:', error);
            res.status(500).json({ error: 'Internal system error' });
        }
    }

    // Updates profile details like name, email, or language
    updateProfile(req, res) {
        const userId = req.user ? req.user.id : '1';
        const { firstName, lastName, preferredName, backupEmail, language } = req.body;

        try {
            const updatedUser = userService.updateProfile(userId, {
                firstName, lastName, preferredName, backupEmail, language
            });

            if (!updatedUser) {
                return res.status(404).json({ error: 'Could not find user to update' });
            }
            res.json({ message: 'Profile saved successfully', user: updatedUser });
        } catch (error) {
            console.error('updateProfile error:', error);
            res.status(500).json({ error: 'Failed to save changes' });
        }
    }

    // Saves changes to specific setting categories (e.g., Notifications or Health)
    updateSettings(req, res) {
        const userId = req.user ? req.user.id : '1';
        const { section, settings } = req.body;

        // Valid categories for settings updates
        if (!['notifications', 'healthData', 'preferences'].includes(section)) {
            return res.status(400).json({ error: 'Invalid settings category' });
        }

        try {
            const updatedUser = userService.updateSettings(userId, section, settings);
            if (!updatedUser) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ message: 'Global settings updated', settings: updatedUser.settings });
        } catch (error) {
            console.error('updateSettings error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Processes a new profile picture upload
    uploadAvatar(req, res) {
        if (!req.file) {
            return res.status(400).json({ error: 'No image was provided' });
        }

        // Generate the web link for the uploaded photo
        const avatarUrl = `/uploads/${req.file.filename}`;

        res.json({
            message: 'Profile photo uploaded',
            avatarUrl: avatarUrl
        });
    }
}

module.exports = new UserController();
