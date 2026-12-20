const {
    createAddress,
    getAddressesByUserId,
    updateAddress,
    deleteAddress,
} = require('../models/addressModel');

// ADDRESS VALIDATION
const validateAddress = (data = {}) => {
    const {
        full_name,
        phone,
        address_line,
        city,
        state,
        pincode,
    } = data;

    const fields = [
        full_name,
        phone,
        address_line,
        city,
        state,
        pincode,
    ];

    if (fields.some(value =>
        typeof value !== 'string' || !value.trim()
    )) {
        return 'Please fill all address fields correctly';
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
        return 'Phone number must contain exactly 10 digits';
    }

    if (!/^[0-9]{6}$/.test(pincode.trim())) {
        return 'Pincode must contain exactly 6 digits';
    }

    if (full_name.trim().length > 100) {
        return 'Name cannot exceed 100 characters';
    }

    if (address_line.trim().length > 255) {
        return 'Address cannot exceed 255 characters';
    }

    if (city.trim().length > 100 || state.trim().length > 100) {
        return 'City or state name is too long';
    }

    return null;
};

// ADD ADDRESS
const addUserAddress = async (req, res) => {
    try {
        const errorMessage = validateAddress(req.body);

        if (errorMessage) {
            return res.status(400).json({
                message: errorMessage,
            });
        }

        const {
            full_name,
            phone,
            address_line,
            city,
            state,
            pincode,
        } = req.body;

        await createAddress(
            req.user.id,
            full_name.trim(),
            phone.trim(),
            address_line.trim(),
            city.trim(),
            state.trim(),
            pincode.trim()
        );

        res.status(201).json({
            message: 'Address added successfully',
        });
    } catch (error) {
        console.error('Add address error:', error);
        res.status(500).json({
            message: 'Server error while adding address',
        });
    }
};

// GET USER ADDRESSES
const getUserAddresses = async (req, res) => {
    try {
        const addresses = await getAddressesByUserId(req.user.id);

        res.status(200).json({
            message: 'Addresses fetched successfully',
            addresses,
        });
    } catch (error) {
        console.error('Get address error:', error);
        res.status(500).json({
            message: 'Server error while fetching addresses',
        });
    }
};

// UPDATE ADDRESS
const editUserAddress = async (req, res) => {
    try {
        const addressId = Number(req.params.id);

        if (!Number.isSafeInteger(addressId) || addressId <= 0) {
            return res.status(400).json({
                message: 'Valid address ID is required',
            });
        }

        const errorMessage = validateAddress(req.body);

        if (errorMessage) {
            return res.status(400).json({
                message: errorMessage,
            });
        }

        const {
            full_name,
            phone,
            address_line,
            city,
            state,
            pincode,
        } = req.body;

        const result = await updateAddress(
            addressId,
            req.user.id,
            full_name.trim(),
            phone.trim(),
            address_line.trim(),
            city.trim(),
            state.trim(),
            pincode.trim()
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Address not found',
            });
        }

        res.status(200).json({
            message: 'Address updated successfully',
        });
    } catch (error) {
        console.error('Update address error:', error);
        res.status(500).json({
            message: 'Server error while updating address',
        });
    }
};

// DELETE ADDRESS
const removeUserAddress = async (req, res) => {
    try {
        const addressId = Number(req.params.id);

        if (!Number.isSafeInteger(addressId) || addressId <= 0) {
            return res.status(400).json({
                message: 'Valid address ID is required',
            });
        }

        const result = await deleteAddress(addressId, req.user.id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Address not found',
            });
        }

        res.status(200).json({
            message: 'Address deleted successfully',
        });
    } catch (error) {
        console.error('Delete address error:', error);
        res.status(500).json({
            message: 'Server error while deleting address',
        });
    }
};

module.exports = {
    addUserAddress,
    getUserAddresses,
    editUserAddress,
    removeUserAddress,
};