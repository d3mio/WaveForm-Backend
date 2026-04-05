const mongoose = require('mongoose');
const EEGSession = require('../../models/EEGSession');
const TDCSSession = require('../../models/TDCSSession');

/**
 * Service to aggregate and format activities from different sources (EEG, tDCS).
 */
class ActivityService {
    async getRecentActivities(userId, limit = 10) {
        // If DB is disconnected, return mock data so the UI isn't blank
        if (mongoose.connection.readyState !== 1) {
            console.log('[ActivityService] DB disconnected, returning mock activities.');
            return this.getMockActivities(limit);
        }

        try {
            // Fetch EEG sessions
            const eegSessions = await EEGSession.find({ userId })
                .sort({ startTime: -1 })
                .limit(limit);
            console.log(`[ActivityService] Found ${eegSessions.length} EEG sessions for user ${userId}`);

            // Fetch tDCS sessions
            const tdcsSessions = await TDCSSession.find({ userId })
                .sort({ startTime: -1 })
                .limit(limit);
            console.log(`[ActivityService] Found ${tdcsSessions.length} tDCS sessions for user ${userId}`);

            // Format EEG sessions
            const formattedEEG = eegSessions.map(s => ({
                id: s._id,
                type: 'eeg',
                title: 'Brain Monitoring',
                startTime: s.startTime,
                duration: s.duration ? `${Math.round(s.duration / 60)} min` : '5 min',
                timeLabel: new Date(s.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                badge: s.stressLevel < 4 ? 'Calm' : s.stressLevel > 7 ? 'High Stress' : 'Balanced',
                color: s.stressLevel < 4 ? '#10B981' : s.stressLevel > 7 ? '#EF4444' : '#3B82F6'
            }));

            // Format tDCS sessions
            const formattedTdcs = tdcsSessions.map(s => ({
                id: s._id,
                type: 'tdcs',
                title: `tDCS: ${s.mode}`,
                startTime: s.startTime,
                duration: `${s.duration} min`,
                timeLabel: new Date(s.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                badge: s.status === 'completed' ? 'Finished' : 'Interrupted',
                color: s.status === 'completed' ? '#8B5CF6' : '#F59E0B'
            }));

            // Merge and sort
            const allActivities = [...formattedEEG, ...formattedTdcs]
                .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
                .slice(0, limit);

            return allActivities;
        } catch (error) {
            console.error('Error fetching recent activities:', error);
            // Fallback to mocks on any error to ensure UI health
            return this.getMockActivities(limit);
        }
    }

    getMockActivities(limit) {
        const now = new Date();
        return [
            {
                id: 'mock-1',
                type: 'eeg',
                title: 'Brain Monitoring',
                startTime: new Date(now.getTime() - 1000 * 60 * 30), // 30 mins ago
                duration: '5 min',
                timeLabel: '10:30 AM',
                badge: 'Focused',
                color: '#10B981'
            },
            {
                id: 'mock-2',
                type: 'tdcs',
                title: 'tDCS: Flow',
                startTime: new Date(now.getTime() - 1000 * 60 * 60 * 2), // 2 hours ago
                duration: '20 min',
                timeLabel: '09:00 AM',
                badge: 'Finished',
                color: '#8B5CF6'
            }
        ].slice(0, limit);
    }
}

module.exports = new ActivityService();
