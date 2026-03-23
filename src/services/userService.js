const User = require('../models/User');

/**
 * Service for working with user account data.
 */
class UserService {

    // Finds a user record by their ID
    async getUser(id) {
        try {
            return await User.findById(id);
        } catch (error) {
            console.error('Error fetching user:', error);
            throw error;
        }
    }

    // Updates basic profile information
    async updateProfile(id, data) {
        try {
            const updates = {};
            if (data.fullName !== undefined) updates.fullName = data.fullName;
            if (data.callingName !== undefined) updates.callingName = data.callingName;
            if (data.backupEmail !== undefined) updates.backupEmail = data.backupEmail;
            if (data.language !== undefined) updates.language = data.language;

            return await User.findByIdAndUpdate(id, updates, { new: true });
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    }

    // Updates specific preference toggles
    async updatePreferences(id, preferences) {
        try {
            const user = await User.findById(id);
            if (!user) return null;

            // Merge existing preferences with updates
            const updatedPreferences = {
                ...user.preferences,
                ...preferences
            };

            user.preferences = updatedPreferences;
            return await user.save();
        } catch (error) {
            console.error('Error updating preferences:', error);
            throw error;
        }
    }

    // Searches for users by name or email
    async searchUsers(query) {
        try {
            return await User.find({
                $or: [
                    { fullName: { $regex: query, $options: 'i' } },
                    { email: { $regex: query, $options: 'i' } }
                ]
            }).select('fullName email profilePicture');
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    }

    // Updates the profile picture URL
    async updateProfilePicture(userId, avatarUrl) {
        try {
            return await User.findByIdAndUpdate(userId, { profilePicture: avatarUrl }, { new: true });
        } catch (error) {
            console.error('Error updating profile picture:', error);
            throw error;
        }
    }
}

module.exports = new UserService();
