const User = require('../../models/User');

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
            if (data.email !== undefined) updates.email = data.email;
            if (data.backupEmail !== undefined) updates.backupEmail = data.backupEmail;
            if (data.language !== undefined) updates.language = data.language;
            if (data.points !== undefined) updates.points = data.points;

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
                ...user.preferences.toObject(),
                ...preferences
            };

            user.preferences = updatedPreferences;
            return await user.save();
        } catch (error) {
            console.error('Error updating preferences:', error);
            throw error;
        }
    }

    // Adds an activity ID to the user's completed list
    async completeActivity(userId, activityId) {
        try {
            return await User.findByIdAndUpdate(
                userId,
                { $addToSet: { completedActivities: activityId } }, // $addToSet avoids duplicates
                { new: true }
            );
        } catch (error) {
            console.error('Error completing activity:', error);
            throw error;
        }
    }

    // Updates the profile picture URL for a user
    async updateProfilePicture(id, avatarUrl) {
        try {
            return await User.findByIdAndUpdate(
                id,
                { profilePicture: avatarUrl },
                { new: true }
            );
        } catch (error) {
            console.error('Error updating profile picture:', error);
            throw error;
        }
    }

    // Atomically increments user points
    async addPoints(id, amount) {
        try {
            return await User.findByIdAndUpdate(
                id,
                { $inc: { points: amount || 0 } },
                { new: true }
            );
        } catch (error) {
            console.error('Error adding points:', error);
            throw error;
        }
    }
}

module.exports = new UserService();
