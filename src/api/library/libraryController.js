const User = require('../../models/User');
const Sound = require('../../models/Sound');

/**
 * Get user's saved sounds
 */
exports.getLibrary = async (req, res) => {
    try {
        const user = await User.findById(req.userId).populate('savedSounds');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json(user.savedSounds);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * Add sound to user's saved sounds
 */
exports.addSound = async (req, res) => {
    try {
        const { soundId } = req.body;
        
        // Check if sound exists
        const sound = await Sound.findById(soundId);
        if (!sound) {
            return res.status(404).json({ message: 'Sound not found' });
        }

        const user = await User.findById(req.userId);
        if (user.savedSounds.includes(soundId)) {
            return res.status(400).json({ message: 'Sound already in library' });
        }

        user.savedSounds.push(soundId);
        await user.save();

        res.status(200).json({ message: 'Sound added to library', library: user.savedSounds });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * Remove sound from user's saved sounds
 */
exports.removeSound = async (req, res) => {
    try {
        const { soundId } = req.params;

        const user = await User.findById(req.userId);
        if (!user.savedSounds.includes(soundId)) {
            return res.status(400).json({ message: 'Sound not in library' });
        }

        user.savedSounds = user.savedSounds.filter(id => id.toString() !== soundId);
        await user.save();

        res.status(200).json({ message: 'Sound removed from library', library: user.savedSounds });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
