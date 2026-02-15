const User = require('../models/User');

/**
 * Service for working with user account data.
 */
class UserService {
    constructor() {
        // We use a Map to keep user records in memory for high speed during development
        this.users = new Map();

        // Initialize a mock user for testing the app features
        const mockUser = new User('1', 'ashen.sankalpa@gmail.com', 'password123', 'Ashen Sankalpa');
        mockUser.preferredName = 'Ashen';
        this.users.set(mockUser.id, mockUser);

        console.log(`System: Mock user ready - ${mockUser.email} (ID: ${mockUser.id})`);
    }

    // Finds a user record by their ID
    getUser(id) {
        return this.users.get(id);
    }

    // Updates basic profile information
    updateProfile(id, data) {
        const user = this.users.get(id);
        if (!user) return null;

        if (data.firstName !== undefined) user.firstName = data.firstName;
        if (data.lastName !== undefined) user.lastName = data.lastName;
        if (data.preferredName !== undefined) user.preferredName = data.preferredName;
        if (data.backupEmail !== undefined) user.backupEmail = data.backupEmail;
        if (data.language !== undefined) user.language = data.language;

        return user;
    }

    // Updates specific categories like notification toggles
    updateSettings(id, section, settings) {
        const user = this.users.get(id);
        if (!user) return null;

        if (user.settings[section]) {
            // We merge the new settings with the existing ones
            user.settings[section] = { ...user.settings[section], ...settings };
            return user;
        }
        return null;
    }

    // Returns the current settings object for the user
    getSettings(id) {
        const user = this.users.get(id);
        return user ? user.settings : null;
    }
}

module.exports = new UserService();
