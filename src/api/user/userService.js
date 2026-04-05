const User = require('../../models/User');

class UserService {
    /**
     * Retrieves a user from the database.
     */
    async getUser(userId) {
        try {
            return await User.findById(userId);
        } catch (error) {
            console.error('UserService.getUser Error:', error);
            throw new Error('Database connection failed.');
        }
    }

    /**
     * Updates the user's profile with validation.
     */
    async updateProfile(userId, updateData) {
        const { fullName, email, language, callingName } = updateData;

        // 🛡️ Strict Email format check
        const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !EMAIL_REGEX.test(email)) {
            throw new Error('Invalid email format. Use name@example.com.');
        }

        try {
            // Check for existing email (if user is changing their email)
            if (email) {
                const existingUser = await User.findOne({ email: email.toLowerCase(), _id: { $ne: userId } });
                if (existingUser) {
                    throw new Error('This email is already in use.');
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
            throw error;
        }
    }

    /**
     * Updates specific app preferences.
     */
    async updatePreferences(userId, preferences) {
        try {
            return await User.findByIdAndUpdate(userId, { $set: { preferences: preferences } }, { new: true });
        } catch (error) {
            throw new Error('Could not save your preferences.');
        }
    }

    /**
     * Updates the profile picture URL.
     */
    async updateProfilePicture(userId, avatarUrl) {
        try {
            return await User.findByIdAndUpdate(userId, { $set: { profilePicture: avatarUrl } }, { new: true });
        } catch (error) {
            throw new Error('Avatar upload failed.');
        }
    }
}

module.exports = new UserService();
