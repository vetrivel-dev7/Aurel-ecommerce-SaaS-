const db = require('../config/db');

// ADD NEW ADDRESS
const createAddress = async (
    user_id,
    full_name,
    phone,
    address_line,
    city,
    state,
    pincode
) => {
    const [result] = await db.execute(
        `INSERT INTO addresses
        (user_id, full_name, phone, address_line, city, state, pincode)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            full_name,
            phone,
            address_line,
            city,
            state,
            pincode
        ]
    );

    return result;
};

// GET USER ADDRESSES
const getAddressesByUserId = async (user_id) => {
    const [rows] = await db.execute(
        `SELECT * FROM addresses
        WHERE user_id = ?
        ORDER BY id DESC`,
        [user_id]
    );

    return rows;
};

// UPDATE ADDRESS
const updateAddress = async (
    id,
    user_id,
    full_name,
    phone,
    address_line,
    city,
    state,
    pincode
) => {
    const [result] = await db.execute(
        `UPDATE addresses
        SET full_name = ?,
            phone = ?,
            address_line = ?,
            city = ?,
            state = ?,
            pincode = ?
        WHERE id = ? AND user_id = ?`,
        [
            full_name,
            phone,
            address_line,
            city,
            state,
            pincode,
            id,
            user_id
        ]
    );

    return result;
};

// DELETE ADDRESS
const deleteAddress = async (id, user_id) => {
    const [result] = await db.execute(
        `DELETE FROM addresses
        WHERE id = ? AND user_id = ?`,
        [id, user_id]
    );

    return result;
};

module.exports = {
    createAddress,
    getAddressesByUserId,
    updateAddress,
    deleteAddress,
};