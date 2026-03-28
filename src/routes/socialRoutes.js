const express = require('express');
const router = express.Router();
const socialController = require('../controllers/socialController');
const auth = require('../middleware/auth');

/**
 * @route   POST /api/social/follow
 * @desc    Follow a user
 * @access  Private
 */
router.post('/follow', auth, socialController.followUser);

/**
 * @route   DELETE /api/social/unfollow/:userIdToUnfollow
 * @desc    Unfollow a user
 * @access  Private
 */
router.delete('/unfollow/:userIdToUnfollow', auth, socialController.unfollowUser);

/**
 * @route   GET /api/social/followers
 * @desc    Get user's followers
 * @access  Private
 */
router.get('/followers', auth, socialController.getFollowers);

/**
 * @route   GET /api/social/following
 * @desc    Get user's following list
 * @access  Private
 */
router.get('/following', auth, socialController.getFollowing);

module.exports = router;
