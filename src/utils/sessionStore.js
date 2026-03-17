/**
 * sessionStore.js
 * ───────────────
 * In-memory store for completed 5-minute EEG AI analysis windows.
 * Provides session history, weekly stress trend, and real-time alerts.
 */

const MAX_SESSIONS = 200; // keep last 200 sessions (~16 hrs at 5-min intervals)

class SessionStore {
    constructor() {
        this.sessions = []; // newest first
    }

    // ── Called by eegStreamService after every 5-min AI window ───────────────
    addSession({ bands, prediction, durationMin = 5 }) {
        const now = Date.now();
        const session = {
            id:         now.toString(),
            timestamp:  now,
            timeLabel:  new Date(now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            dateLabel:  new Date(now).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            duration:   `${durationMin} min`,
            bands:      { ...bands },
            stressIndex: bands.stressIndex || 0,
            // AI prediction
            stress_label:      prediction?.stress_label      || 'Unknown',
            stress_color:      prediction?.stress_color      || '#94A3B8',
            depression_label:  prediction?.depression_label  || 'Unknown',
            depression_color:  prediction?.depression_color  || '#94A3B8',
            emotion_label:     prediction?.emotion_label     || 'Unknown',
            emotion_color:     prediction?.emotion_color     || '#94A3B8',
            stress_confidence: prediction?.stress_confidence || 0,
            emotion_confidence:prediction?.emotion_confidence|| 0,
        };

        this.sessions.unshift(session); // newest first
        if (this.sessions.length > MAX_SESSIONS) this.sessions.pop();
        return session;
    }

    // ── Latest N sessions ─────────────────────────────────────────────────────
    getRecent(n = 20) {
        return this.sessions.slice(0, n);
    }

    // ── Real-time alerts built from the latest AI session ────────────────────
    // Returns all alerts without filtering — user requested this
    getAlerts() {
        if (this.sessions.length === 0) return [];

        const latest = this.sessions[0];
        const alerts = [];

        // Stress alert
        if (latest.stress_label && latest.stress_label !== 'Unknown') {
            const isHigh = ['High', 'Severe', 'Elevated'].some(w =>
                latest.stress_label.toLowerCase().includes(w.toLowerCase())
            );
            alerts.push({
                id:      `stress-${latest.id}`,
                type:    'stress',
                title:   `Stress: ${latest.stress_label}`,
                message: isHigh
                    ? 'Your stress levels are elevated. Consider a breathing exercise.'
                    : `Stress levels are ${latest.stress_label.toLowerCase()}.`,
                color:   latest.stress_color || '#3B82F6',
                bgColor: (latest.stress_color || '#3B82F6') + '18',
                icon:    isHigh ? 'warning-outline' : 'checkmark-circle-outline',
                time:    latest.timeLabel,
                confidence: latest.stress_confidence,
            });
        }

        // Emotion alert
        if (latest.emotion_label && latest.emotion_label !== 'Unknown') {
            alerts.push({
                id:      `emotion-${latest.id}`,
                type:    'emotion',
                title:   `Emotion: ${latest.emotion_label}`,
                message: `Detected emotional state from brainwave patterns.`,
                color:   latest.emotion_color || '#8B5CF6',
                bgColor: (latest.emotion_color || '#8B5CF6') + '18',
                icon:    'happy-outline',
                time:    latest.timeLabel,
                confidence: latest.emotion_confidence,
            });
        }

        // Depression alert
        if (latest.depression_label && latest.depression_label !== 'Unknown') {
            const isElevated = ['Moderate', 'Severe', 'High'].some(w =>
                latest.depression_label.toLowerCase().includes(w.toLowerCase())
            );
            alerts.push({
                id:      `depression-${latest.id}`,
                type:    'depression',
                title:   `Wellbeing: ${latest.depression_label}`,
                message: isElevated
                    ? 'Consider speaking with a professional about your wellbeing.'
                    : `Wellbeing indicator is ${latest.depression_label.toLowerCase()}.`,
                color:   latest.depression_color || '#06B6D4',
                bgColor: (latest.depression_color || '#06B6D4') + '18',
                icon:    isElevated ? 'information-circle-outline' : 'heart-outline',
                time:    latest.timeLabel,
                confidence: 0,
            });
        }

        return alerts;
    }

    // ── Weekly stress trend: average stress index per day for past 7 days ────
    getWeeklyTrend() {
        const days = {};
        const now = new Date();

        // Initialize 7 days
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const key = d.toLocaleDateString('en-US', { weekday: 'short' });
            days[key] = { total: 0, count: 0, label: key };
        }

        // Aggregate real sessions
        for (const s of this.sessions) {
            const label = new Date(s.timestamp).toLocaleDateString('en-US', { weekday: 'short' });
            if (days[label]) {
                days[label].total += s.stressIndex || 0;
                days[label].count++;
            }
        }

        return Object.values(days).map(d => ({
            label: d.label,
            value: d.count > 0 ? parseFloat((d.total / d.count).toFixed(2)) : null,
        }));
    }
}

module.exports = new SessionStore();
