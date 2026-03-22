const authService = require('../services/auth/authService');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.status(200).json(result);
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;
        const result = await authService.signup(fullName, email, password);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
