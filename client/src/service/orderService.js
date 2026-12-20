import api from './api';

// PLACE NEW ORDER
// PLACE NEW ORDER
export const placeOrder = async (addressId, storeId) => {
    const response = await api.post('/orders', {
        address_id: addressId,
        store_id: storeId,
    });

    return response.data;
};

// GET MY ORDERS
export const getMyOrders = async () => {
    const response = await api.get('/orders');
    return response.data;
};

// GET SINGLE ORDER DETAILS
export const getOrderDetails = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
};

// CANCEL MY ORDER
export const cancelMyOrder = async (orderId) => {
    const response = await api.put(`/orders/${orderId}/cancel`);
    return response.data;
};

// GET ALL ORDERS (ADMIN)
export const getAllOrders = async () => {
    const response = await api.get('/orders/admin/all');
    return response.data;
};

// UPDATE ORDER STATUS (ADMIN)
export const updateOrderStatus = async (orderId, status) => {
    const response = await api.put(
        `/orders/admin/${orderId}/status`,
        { status }
    );

    return response.data;
};

// CANCEL ORDER (ADMIN)
export const cancelOrderAdmin = async (orderId) => {
    const response = await api.put(
        `/orders/admin/${orderId}/cancel`
    );

    return response.data;
};

// GET SINGLE ORDER DETAILS FOR STORE OWNER
export const getAdminOrderDetails = async (orderId) => {
    const response = await api.get(`/orders/admin/${orderId}`);
    return response.data;
};