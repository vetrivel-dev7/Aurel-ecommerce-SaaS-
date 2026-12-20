const db = require('../config/db');

// Create a new user
const createUser = async (name, email, hashedPassword) => {
    const [result] = await db.execute(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword]
    );

    return result;
};

// Find user by email
const findUserByEmail = async (email) => {
    const [rows] = await db.execute(
        `SELECT id, name, email, password, role
         FROM users
         WHERE email = ?`,
        [email]
    );

    return rows[0];
};

const updateUserProfile = async (userId, name, email) => {
    const [result] = await db.execute(
        'UPDATE users SET name = ?, email = ? WHERE id = ?',
        [name, email, userId]
    );

    return result;
};

const updateUserPassword = async (userId, hashedPassword) => {
    const [result] = await db.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, userId]
    );

    return result;
};


// GET PLATFORM USER STATISTICS
const getPlatformUserStats = async () => {
    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS total_users,
            SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) AS total_customers,
            SUM(CASE WHEN role = 'store_owner' THEN 1 ELSE 0 END) AS total_store_owners,
            SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS total_admins,
            SUM(CASE WHEN role = 'super_admin' THEN 1 ELSE 0 END) AS total_super_admins
         FROM users`
    );

    return {
        total_users: Number(rows[0].total_users),
        total_customers: Number(rows[0].total_customers),
        total_store_owners: Number(rows[0].total_store_owners),
        total_admins: Number(rows[0].total_admins),
        total_super_admins: Number(rows[0].total_super_admins),
    };
};


module.exports = {
    createUser,
    findUserByEmail,
    updateUserProfile,
    updateUserPassword,
    getPlatformUserStats,
};