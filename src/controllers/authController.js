exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Placeholder logic
        if (email === 'test@test.com' && password === 'password') {
            res.status(200).json({ token: 'fake-jwt-token', user: { id: 1, email } });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Placeholder logic
        res.status(201).json({ message: 'User registered successfully', user: { email } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
