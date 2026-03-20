const GameScore = require('../models/GameScore');

exports.updateScore = async (req, res) => {
    try {
        const { gameName, score, metadata } = req.body;
        const userId = req.user.id;

        if (!gameName || score === undefined) {
            return res.status(400).json({ message: 'Game name and score are required' });
        }

        // Find existing score or create new one
        let gameScore = await GameScore.findOne({ userId, gameName });

        if (gameScore) {
            // Only update if the new score is higher (High Score logic)
            if (score > gameScore.score) {
                gameScore.score = score;
                gameScore.metadata = { ...gameScore.metadata, ...metadata };
                await gameScore.save();
            }
        } else {
            gameScore = new GameScore({
                userId,
                gameName,
                score,
                metadata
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
