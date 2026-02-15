/**
 * Represents a user profile within the system.
 */
class User {
    constructor(id, email, password, name) {
        this.id = id;
        this.email = email;
        this.password = password;

        // Split the full name into first and last categories
        this.firstName = name.split(' ')[0] || '';
        this.lastName = name.split(' ').slice(1).join(' ') || '';

        // This is the name the app uses to address the user (e.g. 'Hello, Ash')
        this.preferredName = null;

        this.backupEmail = '';
        this.language = 'English (US)';
        this.avatar = null;

        // Default app preferences and notification toggles
        this.settings = {
            notifications: {
                deviceStatus: true,
                moodCheck: true,
                streaks: true,
                community: true,
                session: true
            },
            healthData: {
                integration: true,
                autoSync: true,
                shareData: false,
                dataUsage: true
            },
            preferences: {
                darkMode: false,
                pushNotifications: true,
                emailUpdates: true,
                hapticFeedback: true,
                ads: false,
                location: true,
                socialVisibility: true
            }
        };

        this.createdAt = new Date();
        this.lastLogin = new Date();
    }

    // Combines first and last name for display
    getFullName() {
        return `${this.firstName} ${this.lastName}`;
    }
}

module.exports = User;
