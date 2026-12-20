
const express = require('express');

const router = express.Router();

const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const storeOwnerMiddleware = require('../middleware/storeOwnerMiddleware');

// CUSTOMER: PLACE ORDER
router.post(
    '/',
    authMiddleware,
    orderController.placeOrder
);

// CUSTOMER: GET ALL MY ORDERS ACROSS STORES
router.get(
    '/',
    authMiddleware,
    orderController.getMyOrders
);

// CUSTOMER: GET SINGLE ORDER DETAILS
router.get(
    '/:id',
    authMiddleware,
    orderController.getMyOrderDetails
);

// CUSTOMER: CANCEL OWN ORDER
router.put(
    '/:id/cancel',
    authMiddleware,
    orderController.cancelMyOrder
);

// STORE OWNER: GET ORDERS FOR OWN STORE
router.get(
    '/admin/all',
    authMiddleware,
    storeOwnerMiddleware,
    orderController.getAllOrdersAdmin
);

// STORE OWNER: GET SINGLE ORDER DETAILS FOR OWN STORE
router.get(
    '/admin/:id',
    authMiddleware,
    storeOwnerMiddleware,
    orderController.getAdminOrderDetails
);

// STORE OWNER: UPDATE ORDER STATUS FOR OWN STORE
router.put(
    '/admin/:id/status',
    authMiddleware,
    storeOwnerMiddleware,
    orderController.updateOrderStatusAdmin
);

// STORE OWNER: CANCEL ORDER FOR OWN STORE
router.put(
    '/admin/:id/cancel',
    authMiddleware,
    storeOwnerMiddleware,
    orderController.cancelOrderAdminController
);

module.exports = router;
