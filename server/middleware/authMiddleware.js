const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied. No token provided.',
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                message: 'Invalid authentication token',
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is missing');

            return res.status(500).json({
                message: 'Authentication configuration error',
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256'],
            }
        );

        if (
            !decoded ||
            !Number.isSafeInteger(decoded.id) ||
            decoded.id <= 0
        ) {
            return res.status(401).json({
                message: 'Invalid authentication token',
            });
        }

        req.user = decoded;

        return next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token',
        });
    }
};

module.exports = authMiddleware;