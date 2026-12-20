import api from './api';

// GET USER ADDRESSES
export const getMyAddresses = async () => {
    const response = await api.get('/addresses');
    return response.data;
};

// ADD NEW ADDRESS
export const addAddress = async (addressData) => {
    const response = await api.post('/addresses', addressData);
    return response.data;
};

// UPDATE ADDRESS
export const updateAddress = async (id, addressData) => {
    const response = await api.put(`/addresses/${id}`, addressData);
    return response.data;
};

// DELETE ADDRESS
export const deleteAddress = async (id) => {
    const response = await api.delete(`/addresses/${id}`);
    return response.data;
};