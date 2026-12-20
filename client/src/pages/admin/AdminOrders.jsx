
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

import {
    getAllOrders,
    getAdminOrderDetails,
    updateOrderStatus,
    cancelOrderAdmin,
} from '../../service/orderService';

import './AdminOrders.css';

function AdminOrders() {
    const shouldReduceMotion = useReducedMotion();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');

    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [orderDetails, setOrderDetails] = useState({});
    const [detailsLoading, setDetailsLoading] = useState({});
    const [detailsError, setDetailsError] = useState({});

    const fetchOrders = async () => {
        try {
            setLoading(true);

            const data = await getAllOrders();

            setOrders(data.orders || []);
            setError('');
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load orders'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleViewItems = async (orderId) => {
        if (expandedOrderId === orderId) {
            setExpandedOrderId(null);
            return;
        }

        setExpandedOrderId(orderId);

        if (orderDetails[orderId]) return;

        try {
            setDetailsLoading((prev) => ({
                ...prev,
                [orderId]: true,
            }));

            setDetailsError((prev) => ({
                ...prev,
                [orderId]: '',
            }));

            const data = await getAdminOrderDetails(orderId);

            setOrderDetails((prev) => ({
                ...prev,
                [orderId]: data.order,
            }));
        } catch (err) {
            setDetailsError((prev) => ({
                ...prev,
                [orderId]:
                    err.response?.data?.message ||
                    'Unable to load order items',
            }));
        } finally {
            setDetailsLoading((prev) => ({
                ...prev,
                [orderId]: false,
            }));
        }
    };

    const handleStatusUpdate = async (orderId, status) => {
        try {
            await updateOrderStatus(orderId, status);
            await fetchOrders();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to update order status'
            );
        }
    };

    const handleCancelOrder = async (orderId) => {
        const confirmed = window.confirm(
            'Are you sure you want to cancel this order?'
        );

        if (!confirmed) return;

        try {
            await cancelOrderAdmin(orderId);

            setOrderDetails((prev) => {
                const updated = { ...prev };
                delete updated[orderId];
                return updated;
            });

            await fetchOrders();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to cancel order'
            );
        }
    };

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                String(order.id).includes(search) ||
                (order.full_name || '').toLowerCase().includes(search);

            const matchesStatus =
                selectedStatus === 'all' ||
                order.order_status === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }, [orders, searchTerm, selectedStatus]);

    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
        (order) => order.order_status === 'pending'
    ).length;

    const processingOrders = orders.filter(
        (order) => ['confirmed', 'shipped'].includes(order.order_status)
    ).length;

    const deliveredOrders = orders.filter(
        (order) => order.order_status === 'delivered'
    ).length;

    const cancelledOrders = orders.filter(
        (order) => order.order_status === 'cancelled'
    ).length;

    const formatCurrency = (amount) =>
        `₹${Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const getStatusLabel = (status) => {
        const labels = {
            pending: 'Pending',
            confirmed: 'Confirmed',
            shipped: 'Shipped',
            delivered: 'Delivered',
            cancelled: 'Cancelled',
        };

        return labels[status] || status;
    };

    if (loading) {
        return (
            <motion.div
                className="aurel-orders-loading"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
            >
                <div className="aurel-orders-spinner"></div>
                <p>Loading orders...</p>
            </motion.div>
        );
    }

    if (error) {
        return (
            <motion.div
                className="aurel-orders-page"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
            >
                <div className="aurel-orders-error">
                    <h2>Unable to load orders</h2>
                    <p>{error}</p>
                    <button onClick={fetchOrders}>Try Again</button>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            className="aurel-orders-page"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.7,
                ease: [0.22, 1, 0.36, 1]
            }}
        >
            <div className="aurel-orders-container">

                <div className="aurel-orders-breadcrumb">
                    <Link to="/admin/dashboard">Dashboard</Link>
                    <span>/</span>
                    <span>Orders</span>
                </div>

                <header className="aurel-orders-header">
                    <div>
                        <p className="aurel-orders-eyebrow">STORE MANAGEMENT</p>
                        <h1>Orders</h1>
                        <p className="aurel-orders-subtitle">
                            Track customer orders and manage fulfilment.
                        </p>
                    </div>

                    <motion.button
                        className="aurel-orders-refresh"
                        onClick={fetchOrders}
                        disabled={loading}
                        whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
                        whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
                    >
                        ↻ Refresh Orders
                    </motion.button>
                </header>

                <motion.section
                    className="aurel-orders-stats"
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: shouldReduceMotion ? 0 : 0.1
                            }
                        }
                    }}
                >
                    {[
                        {
                            label: 'Total Orders',
                            value: totalOrders,
                            description: 'All customer orders',
                            icon: '▦'
                        },
                        {
                            label: 'Pending',
                            value: pendingOrders,
                            description: 'Awaiting confirmation',
                            icon: '◷'
                        },
                        {
                            label: 'Processing',
                            value: processingOrders,
                            description: 'Confirmed or shipped',
                            icon: '↗'
                        },
                        {
                            label: 'Delivered',
                            value: deliveredOrders,
                            description: 'Successfully delivered',
                            icon: '✓'
                        },
                        {
                            label: 'Cancelled',
                            value: cancelledOrders,
                            description: 'Cancelled orders',
                            icon: '×'
                        }
                    ].map((stat) => (
                        <motion.div
                            key={stat.label}
                            className="aurel-orders-stat"
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.55,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                            whileHover={
                                shouldReduceMotion
                                    ? {}
                                    : {
                                        y: -6,
                                        transition: { duration: 0.25 }
                                    }
                            }
                        >
                            <div className="aurel-orders-stat-top">
                                <span>{stat.label}</span>
                                <span className="aurel-orders-stat-icon">
                                    {stat.icon}
                                </span>
                            </div>
                            <h2>{stat.value}</h2>
                            <p>{stat.description}</p>
                        </motion.div>
                    ))}
                </motion.section>

                <motion.section
                    className="aurel-orders-list-section"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.65,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                >
                    <div className="aurel-orders-list-heading">
                        <div>
                            <p className="aurel-orders-eyebrow">ORDER MANAGEMENT</p>
                            <h2>All Orders <span>({filteredOrders.length})</span></h2>
                        </div>
                    </div>

                    <div className="aurel-orders-toolbar">
                        <div className="aurel-orders-search">
                            <span>⌕</span>
                            <input
                                type="text"
                                placeholder="Search by order ID or customer..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <select
                            className="aurel-orders-filter"
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div className="aurel-orders-table-wrapper">
                        <table className="aurel-orders-table">
                            <thead>
                                <tr>
                                    <th>ORDER ID</th>
                                    <th>CUSTOMER</th>
                                    <th>ORDER VALUE</th>
                                    <th>ORDER DATE</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="aurel-orders-empty">
                                            No orders found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map((order, index) => (
                                        <>
                                            <motion.tr
                                                key={order.id}
                                                initial={
                                                    shouldReduceMotion
                                                        ? false
                                                        : { opacity: 0, y: 12 }
                                                }
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true, amount: 0.1 }}
                                                transition={{
                                                    duration: shouldReduceMotion ? 0 : 0.4,
                                                    delay: shouldReduceMotion
                                                        ? 0
                                                        : Math.min(index * 0.035, 0.25)
                                                }}
                                            >
                                                <td className="aurel-order-id">
                                                    #{order.id}
                                                </td>

                                                <td>
                                                    <div className="aurel-order-customer">
                                                        <div className="aurel-order-avatar">
                                                            {(order.full_name || 'C')
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>
                                                        <strong>{order.full_name}</strong>
                                                    </div>
                                                </td>

                                                <td className="aurel-order-amount">
                                                    {formatCurrency(order.total_amount)}
                                                </td>

                                                <td>{formatDate(order.created_at)}</td>

                                                <td>
                                                    <span className={`aurel-order-status ${order.order_status}`}>
                                                        {getStatusLabel(order.order_status)}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="aurel-order-actions">
                                                        <button
                                                            type="button"
                                                            className="aurel-order-view-items"
                                                            onClick={() => handleViewItems(order.id)}
                                                        >
                                                            {expandedOrderId === order.id
                                                                ? 'Hide Items'
                                                                : 'View Items'}
                                                        </button>

                                                        <select
                                                            value={order.order_status}
                                                            onChange={(e) =>
                                                                handleStatusUpdate(
                                                                    order.id,
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={order.order_status === 'cancelled'}
                                                            className="aurel-order-status-select"
                                                            aria-label={`Update order ${order.id} status`}
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="confirmed">Confirmed</option>
                                                            <option value="shipped">Shipped</option>
                                                            <option value="delivered">Delivered</option>
                                                            <option value="cancelled">Cancelled</option>
                                                        </select>

                                                        {['pending', 'confirmed'].includes(order.order_status) && (
                                                            <motion.button
                                                                className="aurel-order-cancel"
                                                                onClick={() => handleCancelOrder(order.id)}
                                                                whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
                                                                whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                                                            >
                                                                Cancel
                                                            </motion.button>
                                                        )}

                                                        {order.order_status === 'cancelled' && (
                                                            <span className="aurel-order-cancelled-label">
                                                                Cancelled
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>

                                            {expandedOrderId === order.id && (
                                                <tr key={`${order.id}-details`}>
                                                    <td colSpan="6">
                                                        <div className="aurel-admin-order-details">
                                                            <h3>
                                                                Order #{order.id} — Items
                                                            </h3>

                                                            {detailsLoading[order.id] ? (
                                                                <p>Loading order items...</p>
                                                            ) : detailsError[order.id] ? (
                                                                <div>
                                                                    <p>{detailsError[order.id]}</p>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setOrderDetails((prev) => {
                                                                                const updated = { ...prev };
                                                                                delete updated[order.id];
                                                                                return updated;
                                                                            });
                                                                            handleViewItems(order.id);
                                                                        }}
                                                                    >
                                                                        Try Again
                                                                    </button>
                                                                </div>
                                                            ) : orderDetails[order.id] ? (
                                                                <>
                                                                    <div className="aurel-admin-order-items">
                                                                        {orderDetails[order.id].items?.length > 0 ? (
                                                                            orderDetails[order.id].items.map((item) => (
                                                                                <div
                                                                                    className="aurel-admin-order-item"
                                                                                    key={item.id}
                                                                                >
                                                                                    <div className="aurel-admin-order-item-info">
                                                                                        <strong>{item.product_name}</strong>

                                                                                        <div className="aurel-admin-order-variant">
                                                                                            {item.variant_id !== null ? (
                                                                                                <>
                                                                                                    <span>Size: {item.size || '—'}</span>
                                                                                                    <span>Colour: {item.colour || '—'}</span>
                                                                                                </>
                                                                                            ) : (
                                                                                                <span>Standard Product</span>
                                                                                            )}
                                                                                        </div>
                                                                                    </div>

                                                                                    <div className="aurel-admin-order-item-meta">
                                                                                        <span>Qty: {item.quantity}</span>
                                                                                        <span>Unit: {formatCurrency(item.unit_price)}</span>
                                                                                        <strong>
                                                                                            {formatCurrency(
                                                                                                Number(item.unit_price) *
                                                                                                Number(item.quantity)
                                                                                            )}
                                                                                        </strong>
                                                                                    </div>
                                                                                </div>
                                                                            ))
                                                                        ) : (
                                                                            <p>No items found for this order.</p>
                                                                        )}
                                                                    </div>

                                                                    <div className="aurel-admin-order-details-total">
                                                                        <span>Order Total</span>
                                                                        <strong>
                                                                            {formatCurrency(orderDetails[order.id].total_amount)}
                                                                        </strong>
                                                                    </div>
                                                                </>
                                                            ) : null}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.section>

                <footer className="aurel-orders-footer">
                    AUREL STORE MANAGEMENT <span>·</span> ORDER MANAGEMENT
                </footer>
            </div>
        </motion.div>
    );
}

export default AdminOrders;
