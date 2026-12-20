
const db = require('../config/db');

const {
    createOrder,
    addOrderItems,
    getUserOrders,
    getAllOrders,
    updateOrderStatus,
    getOrderById,
    cancelOrder,
    cancelOrderAdmin,
} = require('../models/orderModel');

// PLACE ORDER FOR SELECTED STORE
const placeOrder = async (req, res) => {
    let connection;
    let transactionStarted = false;

    try {
        const user_id = Number(req.user?.id);

        if (!Number.isSafeInteger(user_id) || user_id <= 0) {
            return res.status(401).json({
                message: 'Unauthorized user',
            });
        }
        const addressId = Number(req.body?.address_id);
        const storeId = Number(req.body?.store_id);

        if (!Number.isSafeInteger(addressId) || addressId <= 0) {
            return res.status(400).json({
                message: 'Valid address ID is required',
            });
        }

        if (!Number.isSafeInteger(storeId) || storeId <= 0) {
            return res.status(400).json({
                message: 'Valid store ID is required',
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // VERIFY STORE
        const [stores] = await connection.execute(
            `SELECT id
     FROM stores
     WHERE id = ? AND is_active = 1`,
            [storeId]
        );

        if (stores.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: 'Store not found',
            });
        }

        // VERIFY CUSTOMER ADDRESS
        const [addresses] = await connection.execute(
            `SELECT *
             FROM addresses
             WHERE id = ? AND user_id = ?`,
            [addressId, user_id]
        );

        if (addresses.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: 'Delivery address not found',
            });
        }

        // GET ONLY SELECTED STORE CART ITEMS
        const [cartItems] = await connection.execute(
            `SELECT
        ci.store_id,
        ci.product_id,
        ci.variant_id,
        ci.quantity,
        p.name,
        p.price,
        CASE
            WHEN ci.variant_id IS NOT NULL THEN pv.stock
            ELSE p.stock
        END AS stock,
        pv.size,
        pv.colour
     FROM cart_items ci
     INNER JOIN products p
        ON ci.product_id = p.id
        AND ci.store_id = p.store_id
     INNER JOIN stores s
    ON ci.store_id = s.id
    AND s.is_active = 1   
     LEFT JOIN product_variants pv
        ON ci.variant_id = pv.id
        AND ci.product_id = pv.product_id
        AND ci.store_id = pv.store_id
     WHERE ci.user_id = ?
       AND ci.store_id = ?
     ORDER BY ci.id
     FOR UPDATE`,
            [user_id, storeId]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                message: 'Your store cart is empty',
            });
        }

        let totalCents = 0;

        // VALIDATE STOCK AND PRICE
        for (const item of cartItems) {
            if (
                item.variant_id !== null &&
                (
                    item.stock === null ||
                    item.stock === undefined ||
                    item.size === null ||
                    item.colour === null
                )
            ) {
                throw new Error(
                    `Invalid product variant for ${item.name}`
                );
            }
            const quantity = Number(item.quantity);
            const stock = Number(item.stock);
            const priceCents = Math.round(Number(item.price) * 100);

            if (
                !Number.isSafeInteger(quantity) ||
                quantity <= 0 ||
                !Number.isFinite(stock) ||
                quantity > stock
            ) {
                throw new Error(
                    `Insufficient stock for ${item.name}`
                );
            }

            if (
                !Number.isSafeInteger(priceCents) ||
                priceCents <= 0 ||
                !Number.isFinite(Number(item.price))
            ) {
                throw new Error(
                    `Invalid product price for ${item.name}`
                );
            }

            const itemTotalCents = priceCents * quantity;

            if (
                !Number.isSafeInteger(itemTotalCents) ||
                !Number.isSafeInteger(totalCents + itemTotalCents)
            ) {
                throw new Error('Order total exceeds the allowed limit');
            }

            totalCents += itemTotalCents;
        }

        const totalAmount = totalCents / 100;

        // CREATE ORDER
        const orderResult = await createOrder(
            user_id,
            storeId,
            addresses[0],
            totalAmount,
            connection
        );

        const orderId = orderResult.insertId;

        // SAVE ORDER ITEMS
        await addOrderItems(
            orderId,
            cartItems,
            connection
        );


        // REDUCE PRODUCT / VARIANT STOCK
        for (const item of cartItems) {
            let stockResult;

            // REDUCE SELECTED VARIANT STOCK
            if (item.variant_id !== null) {
                [stockResult] = await connection.execute(
                    `UPDATE product_variants
                     SET stock = stock - ?
                     WHERE id = ?
                       AND product_id = ?
                       AND store_id = ?
                       AND stock >= ?`,
                    [
                        item.quantity,
                        item.variant_id,
                        item.product_id,
                        storeId,
                        item.quantity,
                    ]
                );

                if (stockResult.affectedRows !== 1) {
                    throw new Error(
                        `Insufficient stock for ${item.name}`
                    );
                }
            }

            // REDUCE TOTAL PRODUCT STOCK ONLY ONCE
            const [productStockResult] = await connection.execute(
                `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ?
                   AND store_id = ?
                   AND stock >= ?`,
                [
                    item.quantity,
                    item.product_id,
                    storeId,
                    item.quantity,
                ]
            );

            if (productStockResult.affectedRows !== 1) {
                throw new Error(
                    `Insufficient stock for ${item.name}`
                );
            }
        }

        // CLEAR ONLY SELECTED STORE CART
        await connection.execute(
            `DELETE FROM cart_items
             WHERE user_id = ? AND store_id = ?`,
            [user_id, storeId]
        );

        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            message: 'Order placed successfully',
            order_id: orderId,
            order_ids: [orderId],
            orders: [{
                order_id: orderId,
                store_id: storeId,
                total_amount: totalAmount,
            }],
            total_amount: totalAmount,
            payment_method: 'COD',
        });

    } catch (error) {
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Order rollback error:', rollbackError);
            }
        }

        console.error('Place order error:', error);

        if (
            error.message?.startsWith('Insufficient stock for') ||
            error.message?.startsWith('Invalid product price for') ||
            error.message?.startsWith('Invalid product variant for') ||
            error.message === 'Order total exceeds the allowed limit'
        ) {
            return res.status(400).json({
                message: error.message,
            });
        }

        return res.status(500).json({
            message: 'Server error while placing order',
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

// GET CUSTOMER ORDERS ACROSS ALL STORES
const getMyOrders = async (req, res) => {
    try {
        const orders = await getUserOrders(req.user.id);

        return res.status(200).json({
            message: 'Orders fetched successfully',
            orders,
        });

    } catch (error) {
        console.error('Get orders error:', error);

        return res.status(500).json({
            message: 'Server error while fetching orders',
        });
    }
};

// GET SINGLE CUSTOMER ORDER
const getMyOrderDetails = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: 'Valid order ID is required',
            });
        }

        const order = await getOrderById(orderId, req.user.id);

        if (!order) {
            return res.status(404).json({
                message: 'Order not found',
            });
        }

        return res.status(200).json({
            message: 'Order details fetched successfully',
            order,
        });

    } catch (error) {
        console.error('Order details error:', error);

        return res.status(500).json({
            message: 'Server error while fetching order details',
        });
    }
};

// GET ORDERS FOR AUTHENTICATED STORE OWNER
const getAllOrdersAdmin = async (req, res) => {
    try {
        const orders = await getAllOrders(req.storeId);

        return res.status(200).json({
            message: 'Store orders fetched successfully',
            store_id: req.storeId,
            orders,
        });

    } catch (error) {
        console.error('Store get orders error:', error);

        return res.status(500).json({
            message: 'Server error while fetching store orders',
        });
    }
};

// GET SINGLE ORDER DETAILS FOR AUTHENTICATED STORE OWNER
const getAdminOrderDetails = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: 'Valid order ID is required',
            });
        }

        // Verify order belongs to authenticated store
        const [orders] = await db.execute(
            `SELECT
                o.*,
                s.store_name,
                s.slug AS store_slug
             FROM orders o
             LEFT JOIN stores s ON s.id = o.store_id
             WHERE o.id = ?
               AND o.store_id = ?
             LIMIT 1`,
            [orderId, req.storeId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                message: 'Order not found',
            });
        }

        // Fetch order items with variant snapshots
        const [items] = await db.execute(
            `SELECT
                id,
                order_id,
                product_id,
                variant_id,
                size,
                colour,
                product_name,
                unit_price,
                quantity
             FROM order_items
             WHERE order_id = ?
             ORDER BY id`,
            [orderId]
        );

        return res.status(200).json({
            message: 'Store order details fetched successfully',
            order: {
                ...orders[0],
                items,
            },
        });

    } catch (error) {
        console.error('Store order details error:', error);

        return res.status(500).json({
            message: 'Server error while fetching store order details',
        });
    }
};

// UPDATE ORDER STATUS FOR AUTHENTICATED STORE
const updateOrderStatusAdmin = async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body || {};

        const allowedStatuses = [
            'confirmed',
            'shipped',
            'delivered',
        ];

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: 'Valid order ID is required',
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status',
            });
        }

        const result = await updateOrderStatus(
            orderId,
            req.storeId,
            status
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: result.message,
            });
        }

        return res.status(200).json({
            message: 'Order status updated successfully',
            status,
            store_id: req.storeId,
        });

    } catch (error) {
        console.error('Update order status error:', error);

        return res.status(500).json({
            message: 'Server error while updating order status',
        });
    }
};

// CANCEL ORDER FROM AUTHENTICATED STORE
const cancelOrderAdminController = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: 'Valid order ID is required',
            });
        }

        const result = await cancelOrderAdmin(
            orderId,
            req.storeId
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: result.message,
            });
        }

        return res.status(200).json({
            message: 'Order cancelled successfully',
            store_id: req.storeId,
        });

    } catch (error) {
        console.error('Store cancel order error:', error);

        return res.status(500).json({
            message: 'Server error while cancelling order',
        });
    }
};

// CANCEL CUSTOMER ORDER
const cancelMyOrder = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: 'Valid order ID is required',
            });
        }

        const result = await cancelOrder(orderId, req.user.id);

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: 'Order cannot be cancelled',
            });
        }

        return res.status(200).json({
            message: 'Order cancelled successfully',
        });

    } catch (error) {
        console.error('Cancel order error:', error);

        return res.status(500).json({
            message: 'Server error while cancelling order',
        });
    }
};

module.exports = {
    placeOrder,
    getMyOrders,
    getMyOrderDetails,
    cancelMyOrder,
    getAdminOrderDetails,
    getAllOrdersAdmin,
    updateOrderStatusAdmin,
    cancelOrderAdminController,
};
