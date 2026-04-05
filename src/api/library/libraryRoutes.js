const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/libraryController');
const auth = require('../middleware/auth');

/**
 * @route   GET /api/library
 * @desc    Get user's saved sounds
 * @access  Private
 */
router.get('/', auth, libraryController.getLibrary);

/**
 * @route   POST /api/library
 * @desc    Add sound to library
 * @access  Private
 */
router.post('/', auth, libraryController.addSound);

/**
 * @route   DELETE /api/library/:soundId
 * @desc    Remove sound from library
 * @access  Private
 */
router.delete('/:soundId', auth, libraryController.removeSound);

module.exports = router;
