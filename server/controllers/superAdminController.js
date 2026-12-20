
const {
    getTotalStoreCount,
    getAllStoresForSuperAdmin,
    updateStoreActiveStatus,
} = require('../models/storeModel');

const {
    getPlatformUserStats,
} = require('../models/userModel');

const {
    getTotalPlatformProductCount,
} = require('../models/productModel');

const {
    getPlatformOrderStats,
} = require('../models/orderModel');

// GET SUPER ADMIN DASHBOARD
const getSuperAdminDashboard = async (req, res) => {
    try {
        const [
            totalStores,
            userStats,
            totalProducts,
            orderStats,
            stores,
        ] = await Promise.all([
            getTotalStoreCount(),
            getPlatformUserStats(),
            getTotalPlatformProductCount(),
            getPlatformOrderStats(),
            getAllStoresForSuperAdmin(),
        ]);

        return res.status(200).json({
            message: 'Super Admin dashboard fetched successfully',
            dashboard: {
                total_stores: totalStores,
                ...userStats,
                total_products: totalProducts,
                ...orderStats,
            },

            stores,
        });
    } catch (error) {
        console.error('Super Admin dashboard error:', error);

        return res.status(500).json({
            message: 'Server error while fetching Super Admin dashboard',
        });
    }
};

// ACTIVATE / DEACTIVATE STORE
const updateStoreStatus = async (req, res) => {
    try {
        const storeId = Number(req.params.storeId);
        const { is_active } = req.body;

        if (!Number.isSafeInteger(storeId) || storeId <= 0) {
            return res.status(400).json({
                message: 'Invalid store ID',
            });
        }

        if (storeId === 1) {
            return res.status(403).json({
                message: 'AUREL store status cannot be changed',
            });
        }

        if (typeof is_active !== 'boolean' &&
            ![0, 1].includes(is_active)) {
            return res.status(400).json({
                message: 'is_active must be true, false, 1 or 0',
            });
        }

        const result = await updateStoreActiveStatus(
            storeId,
            is_active ? 1 : 0
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        return res.status(200).json({
            message: is_active ? 'Store activated successfully' : 'Store deactivated successfully',
        });
    } catch (error) {
        console.error('Update store status error:', error);
        return res.status(500).json({
            message: 'Server error while updating store status',
        });
    }
};


module.exports = {
    getSuperAdminDashboard,
    updateStoreStatus,
};
