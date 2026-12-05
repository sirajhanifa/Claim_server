const jwt = require('jsonwebtoken');
const User = require('../models/user');

const authenticateUser = async (req, res, next) => {
    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
        console.error('JWT_SECRET is not configured');
        return res.status(500).json({ message: 'Authentication is unavailable' });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, secretKey);
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired authentication token' });
    }

    if (!decoded || typeof decoded !== 'object' || typeof decoded.username !== 'string') {
        return res.status(401).json({ message: 'Invalid authentication token' });
    }

    const user = await User.findOne({ username: decoded.username });
    if (!user) {
        return res.status(401).json({ message: 'Authenticated user no longer exists' });
    }

    req.user = user;
    next();
};

module.exports = authenticateUser;
