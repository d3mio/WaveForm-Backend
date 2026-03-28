const userService = require('../services/userService');

/**
 * Handles account and profile management for users.
 */
class UserController {

    // Retrieves the current user's profile details
    // GET /api/me
    async getProfile(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';

        try {
            const user = await userService.getUser(userId);
            if (!user) {
                return res.status(404).json({ message: 'User profile not found' });
            }

            // Remove the password and transform relative profile picture to absolute
            const userProfile = user.toObject();
            delete userProfile.passwordHash;

            if (userProfile.profilePicture && userProfile.profilePicture.startsWith('/')) {
                const baseUrl = process.env.APP_URL || `http://${req.hostname}:${process.env.PORT || 5001}`;
                userProfile.profilePicture = `${baseUrl}${userProfile.profilePicture}`;
            }

            res.json(userProfile);
        } catch (error) {
            console.error('getProfile error:', error);
            res.status(500).json({ message: 'Internal system error' });
        }
    }

    // Updates profile details like name, email, or language
    // PATCH /api/me
    async updateProfile(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        const { fullName, callingName, backupEmail, language } = req.body;

        try {
            const updatedUser = await userService.updateProfile(userId, {
                fullName, callingName, backupEmail, language
            });

            if (!updatedUser) {
                return res.status(404).json({ message: 'Could not find user to update' });
            }

            // Strip sensitive fields
            const userProfile = updatedUser.toObject();
            delete userProfile.passwordHash;

            res.json({ message: 'Profile saved successfully', user: userProfile });
        } catch (error) {
            console.error('updateProfile error:', error);
            res.status(500).json({ message: 'Failed to save changes' });
        }
    }

    // Saves changes to specific setting categories (e.g., Notifications or Health)
    // PATCH /api/me/preferences
    async updatePreferences(req, res) {
        const userId = req.userId || (req.user && req.user.id) || '1';
        const { notificationsEnabled, sessionRemindersEnabled, healthDataSyncEnabled } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        try {
            const user = await userService.updatePreferences(userId, {
                notificationsEnabled,
                sessionRemindersEnabled,
                healthDataSyncEnabled
            });

            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json({ message: 'Preferences updated', preferences: updatedUser.preferences });
        } catch (error) {
            console.error('updatePreferences error:', error);
            res.status(500).json({ message: 'Failed to update preferences' });
        }
    }

    // Marks an activity as completed for the current user
    async completeActivity(req, res) {
        const userId = req.userId || (req.user && req.user.id);
        
        if (!userId) {
            return res.status(401).json({ message: 'User ID not found in session' });
        }
        const { activityId } = req.body;

        if (!activityId) {
            return res.status(400).json({ message: 'Activity ID is required' });
        }

        try {
            const updatedUser = await userService.completeActivity(userId, activityId);
            if (!updatedUser) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json({ message: 'Activity marked as completed', completedActivities: updatedUser.completedActivities });
        } catch (error) {
            console.error('completeActivity error:', error);
            res.status(500).json({ message: 'Failed to record activity completion' });
        }
    }

    // Retrieves privacy-specific settings
    // GET /api/me/privacy
    async getPrivacySettings(req, res) {
        const userId = req.userId;

        try {
            const user = await userService.getUser(userId);
            if (!user) return res.status(404).json({ error: 'User not found' });

            res.json({
                profileVisibility: 'Private',
                dataSharing: true,
                personalizedAds: false,
                ...user.privacySettings // From model if exists
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to retrieve privacy settings' });
        }
    }

    // Handles the request to download all user records as JSON
    // GET /api/me/export
    async exportUserData(req, res) {
        const userId = req.userId;

        try {
            const user = await userService.getUser(userId);
            if (!user) return res.status(404).json({ error: 'User not found' });

            // In a real app, this would aggregate data from all collections (EEG, Mood, etc.)
            const userData = {
                profile: user,
                exportedAt: new Date().toISOString(),
                disclaimer: 'This file contains your personal data records from ICECAP-Lite.'
            };

            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename=user-data-${userId}.json`);
            res.send(JSON.stringify(userData, null, 2));
        } catch (error) {
            res.status(500).json({ error: 'Data export failed' });
        }
    }

    // Processes a new profile picture upload
    // POST /api/me/avatar
    async uploadAvatar(req, res) {
        if (!req.file) {
            return res.status(400).json({ message: 'No image was provided' });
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
                avatarUrl: absoluteUrl,
                user: userResponse
            });
        } catch (error) {
            console.error('uploadAvatar error:', error);
            res.status(500).json({ message: 'Failed to update profile picture' });
        }
    }

    // Atomically increments user points (XP)
    async addPoints(req, res) {
        const userId = req.userId || (req.user && req.user.id);
        
        if (!userId) {
            return res.status(401).json({ message: 'User ID not found in session' });
        }
        const { amount } = req.body;

        if (amount === undefined || typeof amount !== 'number') {
            return res.status(400).json({ message: 'Valid point amount is required' });
        }

        try {
            const updatedUser = await userService.addPoints(userId, amount);
            if (!updatedUser) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json({ message: 'Points rewarded successfully', points: updatedUser.points });
        } catch (error) {
            console.error('addPoints error:', error);
            res.status(500).json({ message: 'Failed to update points' });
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
