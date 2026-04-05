const Sound = require('../../models/Sound');
const { sendSuccess, sendError } = require('../../utils/responseUtils');

exports.getAllSounds = async (req, res) => {
    try {
        const { category, search } = req.query;
        let query = {};
        
        if (category) {
            query.category = new RegExp(category, 'i');
        }
        
        if (search) {
            query.$or = [
                { title: new RegExp(search, 'i') },
                { artist: new RegExp(search, 'i') }
            ];
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const sounds = await Sound.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
            
        const total = await Sound.countDocuments(query);
        
        sendSuccess(res, {
            sounds,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        }, 'Sounds retrieved successfully');
    } catch (err) {
        console.error(err.message);
        sendError(res, 'Failed to retrieve sounds');
    }
};

exports.createSound = async (req, res) => {
    try {
        const { title, category, url } = req.body;
        
        if (!title || !category || !url) {
            return sendError(res, 'Title, category, and url (file path) are required', 400);
        }

        // Apply metadata defaults if missing
        const soundData = {
            ...req.body,
            artist: req.body.artist || 'WaveForm Original',
            duration: req.body.duration || '0:00'
        };

        const newSound = new Sound(soundData);
        const sound = await newSound.save();
        sendSuccess(res, sound, 'Sound created successfully', 201);
    } catch (err) {
        console.error(`[Sound Controller] Create Error: ${err.message}`);
        sendError(res, 'Failed to create sound entry');
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await Sound.distinct('category');
        sendSuccess(res, categories, 'Categories retrieved successfully');
    } catch (err) {
        sendError(res, 'Failed to retrieve categories');
    }
};
