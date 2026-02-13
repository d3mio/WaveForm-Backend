module.exports = (req, res, next) => {
    // Mock user for development since auth routes are currently placeholders
    req.user = {
        id: '1',
        email: 'ashensankalpa@gmail.com',
        role: 'user'
    };
    next();
};
