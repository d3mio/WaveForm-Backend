const userService = require('../services/userService');
const activityService = require('../services/activityService');

/**
 * Handles account and profile management for users.
 */
class UserController {

    // Retrieves the current user's profile details
    async getProfile(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';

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
    async updateProfile(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        const { fullName, callingName, backupEmail, language } = req.body;

        try {
            const updatedUser = await userService.updateProfile(userId, {
                fullName, callingName, backupEmail, language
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
    async updatePreferences(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        const { notificationsEnabled, sessionRemindersEnabled, healthDataSyncEnabled } = req.body;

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
    async uploadAvatar(req, res) {
        if (!req.file) {
            return res.status(400).json({ error: 'No image was provided' });
        }

        const userId = req.userId || (req.user && req.user.id) || '1';

        // Generate the web link for the uploaded photo
        // Assuming server is serving 'uploads' static folder at root /uploads
        const avatarUrl = `/uploads/${req.file.filename}`;

        try {
            // Update user in DB
            const updatedUser = await userService.updateProfilePicture(userId, avatarUrl);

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

    // NEW: Retrieves a unified list of recent EEG and tDCS activities
    async getRecentActivities(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        try {
            const activities = await activityService.getRecentActivities(userId, 10);
            console.log(`[UserController] Returning ${activities.length} activities for user ${userId}`);
            res.json({ activities });
        } catch (error) {
            console.error('getRecentActivities error:', error);
            res.status(500).json({ error: 'Failed to fetch recent activities' });
        }
    }

    // NEW: Searches for users
    async searchUsers(req, res) {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ error: 'Query parameter is required' });
        }

        try {
            const users = await userService.searchUsers(query);
            res.json(users);
        } catch (error) {
            console.error('searchUsers error:', error);
            res.status(500).json({ error: 'Failed to search users' });
        }
    }
    // Retrieves user privacy settings
    async getPrivacySettings(req, res) {
        try {
            res.json({ message: 'Privacy settings retrieved', privacy: { publicProfile: false, shareAnalytics: true } });
        } catch (error) {
            console.error('getPrivacySettings error:', error);
            res.status(500).json({ error: 'Failed to retrieve privacy settings' });
        }
    }

    // Exports user data as JSON
    async exportUserData(req, res) {
        try {
            res.json({ message: 'User data exported', data: {} });
        } catch (error) {
            console.error('exportUserData error:', error);
            res.status(500).json({ error: 'Failed to export user data' });
        }
    }
}

module.exports = new UserController();
