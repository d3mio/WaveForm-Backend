
class User {
    constructor(id, email, password, name) {
        this.id = id;
        this.email = email;
        this.password = password; // In real app, this should be hashed

        // Name details
        this.firstName = name.split(' ')[0] || '';
        this.lastName = name.split(' ').slice(1).join(' ') || '';
        // Name details
        this.firstName = name.split(' ')[0] || '';
        this.lastName = name.split(' ').slice(1).join(' ') || '';
        this.preferredName = null; // Set to null to prompt user for "Calling Name"

        // Contact
        this.backupEmail = '';

        this.language = 'English (US)';
        this.avatar = null;

        // Preferences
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

    getFullName() {
        return `${this.firstName} ${this.lastName}`;
    }
}

module.exports = User;
