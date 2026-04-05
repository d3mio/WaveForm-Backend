const GameScore = require('../../models/GameScore');
const GameSession = require('../../models/GameSession');

exports.updateScore = async (req, res) => {
    try {
        const { gameName, score, level, experience, metadata } = req.body;
        const userId = req.user.id;

        if (!gameName) {
            return res.status(400).json({ message: 'Game name is required' });
        }

        // Find existing score or create new one
        let gameScore = await GameScore.findOne({ userId, gameName });

        if (gameScore) {
            // Update fields if provided and higher/new
            if (score !== undefined && score > gameScore.score) {
                gameScore.score = score;
            }
            if (level !== undefined && level > gameScore.level) {
                gameScore.level = level;
            }
            if (experience !== undefined && experience > gameScore.experience) {
                gameScore.experience = experience;
            }
            
            if (metadata) {
                gameScore.metadata = { ...gameScore.metadata, ...metadata };
            }
            await gameScore.save();
        } else {
            gameScore = new GameScore({
                userId,
                gameName,
                score: score || 0,
                level: level || 1,
                experience: experience || 0,
                metadata: metadata || {}
            });
            await gameScore.save();
        }

        res.status(200).json({
            message: 'Score updated successfully',
            data: gameScore
        });
    } catch (error) {
        console.error('Update Score Error:', error);
        res.status(500).json({ message: 'Server error updating score' });
    }
};

exports.getScores = async (req, res) => {
    try {
        const userId = req.user.id;
        const scores = await GameScore.find({ userId });
        
        res.status(200).json({
            message: 'Scores retrieved successfully',
            data: scores
        });
    } catch (error) {
        console.error('Get Scores Error:', error);
        res.status(500).json({ message: 'Server error retrieving scores' });
    }
};

exports.getGameHighScore = async (req, res) => {
    try {
        const { gameName } = req.params;
        const userId = req.user.id;

        const gameScore = await GameScore.findOne({ userId, gameName });
        
        if (!gameScore) {
            return res.status(404).json({ message: 'No score found for this game' });
        }

        res.status(200).json({
            message: 'High score retrieved successfully',
            data: gameScore
        });
    } catch (error) {
        console.error('Get Game High Score Error:', error);
        res.status(500).json({ message: 'Server error retrieving high score' });
    }
};

exports.getLeaderboard = async (req, res) => {
    try {
        const { gameName } = req.params;

        // Get top 10 scores for this game
        const topScores = await GameScore.find({ gameName })
            .sort({ score: -1 })
            .limit(10)
            .populate('userId', 'fullName profilePicture');

        res.status(200).json({
            message: 'Leaderboard retrieved successfully',
            data: topScores
        });
    } catch (error) {
        console.error('Get Leaderboard Error:', error);
        res.status(500).json({ message: 'Server error retrieving leaderboard' });
    }
};

exports.getUserGameSummary = async (req, res) => {
    try {
        const userId = req.user.id;

        const scores = await GameScore.find({ userId });
        
        const summary = {
            totalGamesPlayed: scores.length,
            totalExperience: scores.reduce((sum, s) => sum + (s.experience || 0), 0),
            totalScore: scores.reduce((sum, s) => sum + (s.score || 0), 0),
            averageLevel: scores.length > 0 
                ? Math.round(scores.reduce((sum, s) => sum + (s.level || 1), 0) / scores.length) 
                : 1,
            gameBreakdown: scores.map(s => ({
                gameName: s.gameName,
                level: s.level,
                score: s.score
            }))
        };

        res.status(200).json({
            message: 'Game summary retrieved successfully',
            data: summary
        });
    } catch (error) {
        console.error('Get Game Summary Error:', error);
        res.status(500).json({ message: 'Server error retrieving game summary' });
    }
};

exports.startSession = async (req, res) => {
    try {
        const { gameName, metadata } = req.body;
        const userId = req.user.id;

        const session = new GameSession({
            userId,
            gameName,
            startTime: new Date(),
            status: 'active',
            metadata: metadata || {}
        });

        await session.save();

        res.status(201).json({
            message: 'Game session started',
            data: session
        });
    } catch (error) {
        console.error('Start Session Error:', error);
        res.status(500).json({ message: 'Server error starting session' });
    }
};

exports.endSession = async (req, res) => {
    try {
        const { sessionId, score, level, xpGained, status, metadata } = req.body;
        const userId = req.user.id;

        const session = await GameSession.findOne({ _id: sessionId, userId });

        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        session.endTime = new Date();
        session.duration = Math.floor((session.endTime - session.startTime) / 1000); // duration in seconds
        session.score = score || session.score;
        session.level = level || session.level;
        session.xpGained = xpGained || 0;
        session.status = status || 'completed';
        
        if (metadata) {
            session.metadata = { ...session.metadata, ...metadata };
        }

        await session.save();

        res.status(200).json({
            message: 'Game session ended',
            data: session
        });
    } catch (error) {
        console.error('End Session Error:', error);
        res.status(500).json({ message: 'Server error ending session' });
    }
};
