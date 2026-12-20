
const db = require('../config/db');

// CREATE ONE ORDER FOR ONE STORE
const createOrder = async (
    user_id,
    store_id,
    address,
    total_amount,
    connection
) => {
    const [result] = await connection.execute(
        `INSERT INTO orders
            (
                user_id,
                store_id,
                full_name,
                phone,
                address_line,
                city,
                state,
                pincode,
                total_amount
            )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            store_id,
            address.full_name,
            address.phone,
            address.address_line,
            address.city,
            address.state,
            address.pincode,
            total_amount
        ]
    );

    return result;
};


// ADD ITEMS TO AN ORDER WITH VARIANT SNAPSHOT
const addOrderItems = async (order_id, cartItems, connection) => {
    for (const item of cartItems) {
        await connection.execute(
            `INSERT INTO order_items
                (
                    order_id,
                    product_id,
                    variant_id,
                    size,
                    colour,
                    product_name,
                    unit_price,
                    quantity
                )
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                order_id,
                item.product_id,
                item.variant_id ?? null,
                item.size ?? null,
                item.colour ?? null,
                item.product_name ?? item.name,
                item.price,
                item.quantity
            ]
        );
    }
};


// RESTORE STOCK FOR ORDER ITEMS
const restoreOrderItemStock = async (items, store_id, connection) => {
    for (const item of items) {
        const quantity = Number(item.quantity);

        if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            throw new Error('Invalid order item quantity');
        }

        if (item.product_id === null) {
            continue;
        }

        if (item.variant_id !== null) {

            // RESTORE EXACT VARIANT STOCK
            const [variantResult] = await connection.execute(
                `UPDATE product_variants
                 SET stock = stock + ?
                 WHERE id = ?
                   AND product_id = ?
                   AND store_id = ?
                   AND stock <= 2147483647 - ?`,
                [
                    quantity,
                    item.variant_id,
                    item.product_id,
                    store_id,
                    quantity
                ]
            );

            if (variantResult.affectedRows !== 1) {
                throw new Error(
                    `Variant stock restoration failed for variant ID ${item.variant_id}`
                );
            }

            // RESTORE TOTAL PRODUCT STOCK
            const [productResult] = await connection.execute(
                `UPDATE products
                 SET stock = stock + ?
                 WHERE id = ?
                   AND store_id = ?
                   AND stock <= 2147483647 - ?`,
                [
                    quantity,
                    item.product_id,
                    store_id,
                    quantity
                ]
            );

            if (productResult.affectedRows !== 1) {
                throw new Error(
                    `Product stock restoration failed for product ID ${item.product_id}`
                );
            }

        } else {

            // RESTORE NORMAL PRODUCT STOCK
            const [productResult] = await connection.execute(
                `UPDATE products
                 SET stock = stock + ?
                 WHERE id = ?
                   AND store_id = ?
                   AND stock <= 2147483647 - ?`,
                [
                    quantity,
                    item.product_id,
                    store_id,
                    quantity
                ]
            );

            if (productResult.affectedRows !== 1) {
                throw new Error(
                    `Product stock restoration failed for product ID ${item.product_id}`
                );
            }
        }
    }
};


// GET ALL CUSTOMER ORDERS ACROSS STORES
const getUserOrders = async (user_id) => {
    const [rows] = await db.execute(
        `SELECT
            orders.*,
            stores.store_name,
            stores.slug AS store_slug
         FROM orders
         LEFT JOIN stores
            ON orders.store_id = stores.id
         WHERE orders.user_id = ?
         ORDER BY orders.created_at DESC`,
        [user_id]
    );

    return rows;
};


// GET ORDER STATISTICS FOR ONE STORE
const getStoreOrderStats = async (storeId) => {
    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS total_orders,
            COALESCE(
                SUM(
                    CASE
                        WHEN order_status != 'cancelled'
                        THEN total_amount
                        ELSE 0
                    END
                ), 0
            ) AS total_sales,
            SUM(
                CASE
                    WHEN order_status = 'pending'
                    THEN 1
                    ELSE 0
                END
            ) AS pending_orders
         FROM orders
         WHERE store_id = ?`,
        [storeId]
    );

    return rows[0];
};


// GET TOTAL ORDER AND SALES STATISTICS ACROSS ALL STORES
const getPlatformOrderStats = async () => {
    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS total_orders,
            COALESCE(
                SUM(
                    CASE
                        WHEN order_status != 'cancelled'
                        THEN total_amount
                        ELSE 0
                    END
                ), 0
            ) AS total_sales
         FROM orders`
    );

    return {
        total_orders: Number(rows[0].total_orders),
        total_sales: Number(rows[0].total_sales)
    };
};


// GET ORDERS FOR ONE STORE OWNER
const getAllOrders = async (store_id) => {
    const [rows] = await db.execute(
        `SELECT
            orders.*,
            users.name AS customer_name,
            users.email AS customer_email
         FROM orders
         INNER JOIN users
            ON orders.user_id = users.id
         WHERE orders.store_id = ?
         ORDER BY orders.created_at DESC`,
        [store_id]
    );

    return rows;
};


// GET CUSTOMER ORDER DETAILS
const getOrderById = async (order_id, user_id) => {
    const [orders] = await db.execute(
        `SELECT
            orders.*,
            stores.store_name,
            stores.slug AS store_slug
         FROM orders
         LEFT JOIN stores
            ON orders.store_id = stores.id
         WHERE orders.id = ?
           AND orders.user_id = ?`,
        [order_id, user_id]
    );

    if (orders.length === 0) {
        return null;
    }

    const [items] = await db.execute(
        `SELECT order_items.*
         FROM order_items
         INNER JOIN orders
            ON order_items.order_id = orders.id
         WHERE order_items.order_id = ?
           AND orders.user_id = ?`,
        [order_id, user_id]
    );

    return {
        ...orders[0],
        items
    };
};


// UPDATE ORDER STATUS FOR ONE STORE
const updateOrderStatus = async (order_id, store_id, status) => {
    const allowedTransitions = {
        pending: ['confirmed'],
        confirmed: ['shipped'],
        shipped: ['delivered'],
        delivered: [],
        cancelled: []
    };

    let connection;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();

        const [orders] = await connection.execute(
            `SELECT order_status
             FROM orders
             WHERE id = ?
               AND store_id = ?
             FOR UPDATE`,
            [order_id, store_id]
        );

        if (orders.length === 0) {
            await connection.rollback();

            return {
                affectedRows: 0,
                message: 'Order not found in this store'
            };
        }

        const currentStatus = orders[0].order_status;
        const allowedNextStatuses =
            allowedTransitions[currentStatus] || [];

        if (!allowedNextStatuses.includes(status)) {
            await connection.rollback();

            return {
                affectedRows: 0,
                message: `Cannot change ${currentStatus} to ${status}`
            };
        }

        const [result] = await connection.execute(
            `UPDATE orders
             SET order_status = ?
             WHERE id = ?
               AND store_id = ?`,
            [status, order_id, store_id]
        );

        if (result.affectedRows !== 1) {
            await connection.rollback();

            return {
                affectedRows: 0,
                message: 'Order status update failed'
            };
        }

        await connection.commit();

        return result;

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    'Transaction rollback error:',
                    rollbackError
                );
            }
        }

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// CANCEL CUSTOMER ORDER + RESTORE STOCK
const cancelOrder = async (order_id, user_id) => {
    let connection;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();

        const [orders] = await connection.execute(
            `SELECT id, store_id, order_status
             FROM orders
             WHERE id = ?
               AND user_id = ?
             FOR UPDATE`,
            [order_id, user_id]
        );

        if (
            orders.length === 0 ||
            orders[0].order_status !== 'pending'
        ) {
            await connection.rollback();

            return {
                affectedRows: 0
            };
        }

        const store_id = orders[0].store_id;

        const [items] = await connection.execute(
            `SELECT product_id, variant_id, quantity
             FROM order_items
             WHERE order_id = ?`,
            [order_id]
        );

        await restoreOrderItemStock(
            items,
            store_id,
            connection
        );

        const [result] = await connection.execute(
            `UPDATE orders
             SET order_status = 'cancelled'
             WHERE id = ?
               AND user_id = ?
               AND store_id = ?
               AND order_status = 'pending'`,
            [order_id, user_id, store_id]
        );

        if (result.affectedRows !== 1) {
            throw new Error('Customer order cancellation failed');
        }

        await connection.commit();

        return result;

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    'Transaction rollback error:',
                    rollbackError
                );
            }
        }

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// CANCEL ONE STORE ORDER + RESTORE STOCK
const cancelOrderAdmin = async (order_id, store_id) => {
    let connection;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();

        const [orders] = await connection.execute(
            `SELECT id, store_id, order_status
             FROM orders
             WHERE id = ?
               AND store_id = ?
             FOR UPDATE`,
            [order_id, store_id]
        );

        if (orders.length === 0) {
            await connection.rollback();

            return {
                affectedRows: 0,
                message: 'Order not found in this store'
            };
        }

        if (
            !['pending', 'confirmed'].includes(
                orders[0].order_status
            )
        ) {
            await connection.rollback();

            return {
                affectedRows: 0,
                message: 'This order cannot be cancelled'
            };
        }

        const [items] = await connection.execute(
            `SELECT product_id, variant_id, quantity
             FROM order_items
             WHERE order_id = ?`,
            [order_id]
        );

        await restoreOrderItemStock(
            items,
            store_id,
            connection
        );

        const [result] = await connection.execute(
            `UPDATE orders
             SET order_status = 'cancelled'
             WHERE id = ?
               AND store_id = ?
               AND order_status IN ('pending', 'confirmed')`,
            [order_id, store_id]
        );

        if (result.affectedRows !== 1) {
            throw new Error('Store order cancellation failed');
        }

        await connection.commit();

        return result;

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    'Transaction rollback error:',
                    rollbackError
                );
            }
        }

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


module.exports = {
    createOrder,
    addOrderItems,
    getUserOrders,
    getAllOrders,
    updateOrderStatus,
    getOrderById,
    cancelOrder,
    cancelOrderAdmin,
    getStoreOrderStats,
    getPlatformOrderStats
};
