const Sound = require('../models/Sound');

exports.getAllSounds = async (req, res) => {
    try {
        const sounds = await Sound.find();
        res.json(sounds);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.createSound = async (req, res) => {
    try {
        const newSound = new Sound(req.body);
        const sound = await newSound.save();
        res.json(sound);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
