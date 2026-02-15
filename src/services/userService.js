
const User = require('../models/User');

class UserService {
    constructor() {
        this.users = new Map();

        // Mock User for testing
        const mockUser = new User('1', 'ashen.sankalpa@gmail.com', 'password123', 'Ashen Sankalpa');
        this.users.set(mockUser.id, mockUser);
        console.log("Mock user initialized: " + mockUser.email);
    }

    /**
     * Get user by ID
     */
    getUser(id) {
        return this.users.get(id);
    }

    /**
     * Update user profile
     */
    updateProfile(id, data) {
        const user = this.users.get(id);
        if (!user) return null;

        if (data.firstName !== undefined) user.firstName = data.firstName;
        if (data.lastName !== undefined) user.lastName = data.lastName;
        if (data.preferredName !== undefined) user.preferredName = data.preferredName;
        if (data.backupEmail !== undefined) user.backupEmail = data.backupEmail;
        if (data.language !== undefined) user.language = data.language;
        // Email usually managed separately for security

        return user;
    }

    /**
     * Update user settings (Notifications, Health, Preferences)
     */
    updateSettings(id, section, settings) {
        const user = this.users.get(id);
        if (!user) return null;

        if (user.settings[section]) {
            user.settings[section] = { ...user.settings[section], ...settings };
            return user;
        }
        return null;
    }

    /**
     * Get user settings
     */
    getSettings(id) {
        const user = this.users.get(id);
        return user ? user.settings : null;
    }
}

module.exports = new UserService();
