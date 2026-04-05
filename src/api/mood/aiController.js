const Mood = require('../../models/Mood');
const User = require('../../models/User');
const axios = require('axios');

// Cerebras API Configuration
const CEREBRAS_API_KEY = process.env.CEREBRAS_API_KEY || 'csk-9p2mvrekrjhjdh68jv9vp4w6r26hxy28v3kyje9nc3xv2rfd';
const CEREBRAS_API_URL = 'https://api.cerebras.ai/v1/chat/completions';

/**
 * AI Assistant Controller: Securely handles AI completions with user context.
 */
const aiController = {
    // Generates a chat completion with name, points, and mood history context
    async chatWithContext(req, res) {
        const userId = req.userId || (req.user && req.user.id);
        const { messages, options } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        try {
            // 1. Fetch User Data (Name, Points)
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ message: 'User record not found' });
            }

            // 2. Fetch Recent Moods (Last 3 days)
            const threeDaysAgo = new Date();
            threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
            const recentMoods = await Mood.find({
                userId,
                timestamp: { $gte: threeDaysAgo }
            }).sort({ timestamp: -1 }).limit(5);

            const moodContext = recentMoods.length > 0 
                ? ` Their recent moods were: ${recentMoods.map(m => `${m.mood} (Score: ${m.score || 'N/A'})`).join(', ')}.`
                : " No recent mood data recorded yet.";

            // 3. Construct System Prompt
            const systemPrompt = `You are a helpful and compassionate AI wellness assistant for WaveForm. 
            The user's name is ${user.callingName || user.fullName}. 
            They currently have ${user.points || 0} XP points.${moodContext}
            Keep your responses concise, warm, and supportive. Focus on mental well-being.
            If this is the first message (greeting), acknowledge their progress or recent mood naturally.`;

            // 4. Call Cerebras API
            const response = await axios.post(CEREBRAS_API_URL, {
                model: 'llama3.1-8b',
                messages: [
                    { role: 'system', content: systemPrompt },
                    ...messages
                ],
                temperature: options?.temperature || 0.7,
                max_tokens: options?.max_tokens || 300,
                top_p: 0.95
            }, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${CEREBRAS_API_KEY}`
                }
            });

            res.json({
                text: response.data.choices[0].message.content.trim(),
                userContext: {
                    fullName: user.fullName,
                    points: user.points,
                    recentMood: recentMoods[0]?.mood || 'Neutral'
                }
            });

        } catch (error) {
            const errorDetails = error.response ? {
                status: error.response.status,
                data: error.response.data
            } : { message: error.message };
            
            console.error('aiController detailed error:', JSON.stringify(errorDetails, null, 2));
            res.status(500).json({ message: 'AI Assistant is currently unavailable' });
        }
    }
};

module.exports = aiController;
