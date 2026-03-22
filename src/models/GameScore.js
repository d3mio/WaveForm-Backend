const mongoose = require('mongoose');

const gameScoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  gameName: {
    type: String,
    required: true,
    enum: ['blockBlast', 'mandalaArt', 'bubblePop', 'ballSort', 'gentleMatch']
  },
  score: {
    type: Number,
    required: true,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  experience: {
    type: Number,
    default: 0
  },
  metadata: {
    type: Object,
    default: {}
  }
}, {
  timestamps: true
});

// Index for quick lookup of a user's high score in a specific game
gameScoreSchema.index({ userId: 1, gameName: 1 }, { unique: true });

const GameScore = mongoose.model('GameScore', gameScoreSchema);

module.exports = GameScore;
