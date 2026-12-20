
const db = require('../config/db');

const superAdminMiddleware = async (req, res, next) => {
    try {
        if (
            !req.user ||
            !Number.isSafeInteger(req.user.id) ||
            req.user.id <= 0
        ) {
            return res.status(401).json({
                message: 'Unauthorized access',
            });
        }

        const [rows] = await db.execute(
            'SELECT id, role FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'User not found',
            });
        }

        if (rows[0].role !== 'super_admin') {
            return res.status(403).json({
                message: 'Access denied. Super Admin only.',
            });
        }

        return next();
    } catch (error) {
        console.error('Super Admin middleware error:', error);

        return res.status(500).json({
            message: 'Server error while checking Super Admin permission',
        });
    }
};

module.exports = superAdminMiddleware;
