const User = require('../../models/User');

/**
 * Follow a user
 */
exports.followUser = async (req, res) => {
    try {
        const { userIdToFollow } = req.body;

        if (req.userId === userIdToFollow) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }

        const userToFollow = await User.findById(userIdToFollow);
        if (!userToFollow) {
            return res.status(404).json({ message: 'User to follow not found' });
        }

        const currentUser = await User.findById(req.userId);
        
        if (currentUser.following.includes(userIdToFollow)) {
            return res.status(400).json({ message: 'You are already following this user' });
        }

        // Add to following
        currentUser.following.push(userIdToFollow);
        await currentUser.save();

        // Add to followers of the target user
        userToFollow.followers.push(req.userId);
        await userToFollow.save();

        res.status(200).json({ message: 'User followed successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * Unfollow a user
 */
exports.unfollowUser = async (req, res) => {
    try {
        const { userIdToUnfollow } = req.params;

        const currentUser = await User.findById(req.userId);
        if (!currentUser.following.includes(userIdToUnfollow)) {
            return res.status(400).json({ message: 'You are not following this user' });
        }

        const userToUnfollow = await User.findById(userIdToUnfollow);
        if (!userToUnfollow) {
            return res.status(404).json({ message: 'User to unfollow not found' });
        }

        // Remove from following
        currentUser.following = currentUser.following.filter(id => id.toString() !== userIdToUnfollow);
        await currentUser.save();

        // Remove from followers of the target user
        userToUnfollow.followers = userToUnfollow.followers.filter(id => id.toString() !== req.userId);
        await userToUnfollow.save();

        res.status(200).json({ message: 'User unfollowed successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * Get followers list
 */
exports.getFollowers = async (req, res) => {
    try {
        const user = await User.findById(req.userId).populate('followers', 'fullName email profilePicture');
        res.status(200).json(user.followers);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * Get following list
 */
exports.getFollowing = async (req, res) => {
    try {
        const user = await User.findById(req.userId).populate('following', 'fullName email profilePicture');
        res.status(200).json(user.following);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
