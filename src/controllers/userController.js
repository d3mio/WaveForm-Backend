const userService = require('../services/userService');

/**
 * Handles account and profile management for users.
 */
class UserController {

    // Retrieves the current user's profile details
    // GET /api/me
    async getProfile(req, res) {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        try {
            const user = await userService.getUser(userId);
            if (!user) {
                return res.status(404).json({ error: 'User profile not found' });
            }

            // Remove the password before sending the profile to the frontend
            const userProfile = user.toObject();
            delete userProfile.passwordHash;

            res.json(userProfile);
        } catch (error) {
            console.error('getProfile error:', error);
            res.status(500).json({ error: 'Internal system error' });
        }
    }

    // Updates profile details like name, email, or language
    // PATCH /api/me
    async updateProfile(req, res) {
        const userId = req.userId;
        const { fullName, callingName, email, language } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        try {
            const updatedUser = await userService.updateProfile(userId, {
                fullName, callingName, email, language
            });

            if (!updatedUser) {
                return res.status(404).json({ error: 'Could not find user to update' });
            }

            // Strip sensitive fields
            const userProfile = updatedUser.toObject();
            delete userProfile.passwordHash;

            res.json({ message: 'Profile saved successfully', user: userProfile });
        } catch (error) {
            console.error('updateProfile error:', error);
            res.status(500).json({ error: 'Failed to save changes' });
        }
    }

    // Saves changes to specific setting categories (e.g., Notifications or Health)
    // PATCH /api/me/preferences
    async updatePreferences(req, res) {
        const userId = req.userId;
        const { notificationsEnabled, sessionRemindersEnabled, healthDataSyncEnabled } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        try {
            const updatedUser = await userService.updatePreferences(userId, {
                notificationsEnabled, sessionRemindersEnabled, healthDataSyncEnabled
            });

            if (!updatedUser) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ message: 'Preferences updated', preferences: updatedUser.preferences });
        } catch (error) {
            console.error('updatePreferences error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Processes a new profile picture upload
    // POST /api/me/avatar
    async uploadAvatar(req, res) {
        if (!req.file) {
            return res.status(400).json({ error: 'No image was provided' });
        }

        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Generate the relative URL for the uploaded photo
        const avatarUrl = `/uploads/${req.file.filename}`;

        try {
            // Update user in DB
            const updatedUser = await userService.updateProfilePicture(userId, avatarUrl);

            if (!updatedUser) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json({
                message: 'Profile photo uploaded successfully',
                avatarUrl: avatarUrl,
                user: updatedUser
            });
        } catch (error) {
            console.error('uploadAvatar error:', error);
            res.status(500).json({ error: 'Failed to update profile picture' });
        }
    }
}

module.exports = new UserController();
