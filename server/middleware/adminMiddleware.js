const db = require('../config/db');

const adminMiddleware = async (req, res, next) => {
    try {
        // Check authentication data
        if (!req.user || !Number.isSafeInteger(req.user.id) || req.user.id <= 0) {
            return res.status(401).json({
                message: 'Unauthorized access',
            });
        }

        const userId = req.user.id;

        // Check current role from database
        const [rows] = await db.execute(
            'SELECT id, role FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'User not found',
            });
        }

        if (rows[0].role !== 'admin') {
            return res.status(403).json({
                message: 'Access denied. Admin only.',
            });
        }

        return next();

    } catch (error) {
        console.error('Admin middleware error:', error);

        return res.status(500).json({
            message: 'Server error while checking admin permission',
        });
    }
};

module.exports = adminMiddleware;