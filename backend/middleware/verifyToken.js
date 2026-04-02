const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: { message: 'Unauthorized - Missing or invalid token format' } });
    }

    const token = authHeader.split(' ')[1];

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ error: { message: 'Internal Server Error - JWT Secret is not defined' } });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: { message: 'Unauthorized - Invalid token' } });
        }

        // Attach decoded user ID to req.user
        req.user = { id: decoded.id };
        next();
    });
};

module.exports = verifyToken;
