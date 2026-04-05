const User = require('../../models/User');

class UserService {
    /**
     * Retrieves a user from the database.
     * @param {string} userId
     */
    async getUser(userId) {
        try {
            return await User.findById(userId);
        } catch (error) {
            console.error('UserService.getUser Error:', error);
            throw new Error('Database connection failed during profile retrieval.');
        }
    }

    /**
     * Updates the user's profile with validation.
     * @param {string} userId
     * @param {Object} updateData
     */
    async updateProfile(userId, updateData) {
        const { fullName, email, language, callingName } = updateData;

        // 1. Validate Email format
        const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !EMAIL_REGEX.test(email)) {
            throw new Error('Invalid email format. Please provide a standard email address.');
        }

        try {
            // 2. Check for email duplicates (if user is changing their email)
            if (email) {
                const existingUser = await User.findOne({ email: email.toLowerCase(), _id: { $ne: userId } });
                if (existingUser) {
                    throw new Error('This email is already in use by another account.');
                }
            }

            const user = await User.findById(userId);
            if (!user) throw new Error('User not found.');

            if (fullName) user.fullName = fullName;
            if (email) user.email = email.toLowerCase();
            if (language) user.language = language;
            if (callingName) user.callingName = callingName;

            return await user.save();
        } catch (error) {
            console.error('UserService.updateProfile Error:', error);
            throw error; // Rethrow specifically for the controller to handle
        }
    }

    /**
     * Updates specific app preferences.
     */
    async updatePreferences(userId, preferences) {
        try {
            return await User.findByIdAndUpdate(
                userId,
                { $set: { preferences: preferences } },
                { new: true }
            );
        } catch (error) {
            throw new Error('Could not save your preferences at this moment.');
        }
    }

    /**
     * Updates the profile picture URL.
     */
    async updateProfilePicture(userId, avatarUrl) {
        try {
            return await User.findByIdAndUpdate(
                userId,
                { $set: { profilePicture: avatarUrl } },
                { new: true }
            );
        } catch (error) {
            throw new Error('Avatar upload failed on the database level.');
        }
    }

    /**
     * Searches for users based on name, email, or callingName.
     */
    async searchUsers(query) {
        try {
            return await User.find({
                $or: [
                    { fullName: { $regex: query, $options: 'i' } },
                    { email: { $regex: query, $options: 'i' } },
                    { callingName: { $regex: query, $options: 'i' } }
                ]
            }).select('fullName email callingName profilePicture').limit(20);
        } catch (error) {
            console.error('UserService.searchUsers Error:', error);
            return [];
        }
    }
}

module.exports = new UserService();
