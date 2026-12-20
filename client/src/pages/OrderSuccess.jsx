
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { getOrderDetails } from '../service/orderService';

function OrderSuccess() {
    const shouldReduceMotion = useReducedMotion();
    const { id } = useParams();

    const [animationStage, setAnimationStage] = useState(0);
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [orderError, setOrderError] = useState('');

    const orderIds = (id || '')
        .split(',')
        .map((orderId) => orderId.trim())
        .filter(Boolean);

    useEffect(() => {
        if (shouldReduceMotion) {
            setAnimationStage(3);
            return;
        }

        const timers = [
            setTimeout(() => setAnimationStage(1), 1400),
            setTimeout(() => setAnimationStage(2), 3000),
            setTimeout(() => setAnimationStage(3), 5000),
        ];

        return () => {
            timers.forEach(clearTimeout);
        };
    }, [shouldReduceMotion]);

    // FETCH ORDER DETAILS
    useEffect(() => {
        let isActive = true;

        const fetchOrders = async () => {
            if (orderIds.length === 0) {
                setOrderError('Order information is unavailable.');
                setLoadingOrders(false);
                return;
            }

            try {
                setLoadingOrders(true);
                setOrderError('');

                const results = await Promise.all(
                    orderIds.map((orderId) =>
                        getOrderDetails(orderId)
                    )
                );

                if (isActive) {
                    setOrders(
                        results.map((result) => result.order)
                    );
                }
            } catch (err) {
                if (isActive) {
                    setOrderError(
                        err.response?.data?.message ||
                        'Unable to load order details.'
                    );
                }
            } finally {
                if (isActive) {
                    setLoadingOrders(false);
                }
            }
        };

        fetchOrders();

        return () => {
            isActive = false;
        };
    }, [id]);

    // PRICE FORMAT
    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    // ORDER STATUS
    const getStatusLabel = (status) => {
        const labels = {
            pending: 'Order Received',
            confirmed: 'Confirmed',
            shipped: 'Shipped',
            delivered: 'Delivered',
            cancelled: 'Cancelled',
        };

        return labels[status] || status;
    };

    const allItems = orders.flatMap((order) =>
        (order.items || []).map((item) => ({
            ...item,
            store_name: order.store_name,
        }))
    );

    const grandTotal = orders.reduce(
        (total, order) => total + Number(order.total_amount || 0),
        0
    );

    const paymentMethod = orders[0]?.payment_method || 'COD';

    const isCancelled = orders.some(
        (order) => order.order_status === 'cancelled'
    );

    return (
        <motion.div
            className="aurel-success-page"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
        >

            {/* NAVBAR */}
            <nav className="aurel-success-nav">
                <Link to="/home" className="aurel-success-logo">
                    AUREL<span>.</span>
                </Link>

                <div className="aurel-success-nav-links">
                    <Link to="/home">HOME</Link>
                    <Link to="/cart">CART ↗</Link>
                </div>
            </nav>

            {/* SUCCESS CONTENT */}
            <main className="aurel-success-main">

                <AnimatePresence mode="wait">
                    {animationStage === 0 && (
                        <motion.div
                            key="product"
                            className="aurel-delivery-scene"
                            initial={{ opacity: 0, y: 70, scale: 0.7 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -50, scale: 0.7 }}
                            transition={{ duration: 0.8 }}
                        >
                            <div className="aurel-arrival-product">
                                <span>AUREL.</span>
                                <div className="aurel-product-shape"></div>
                            </div>
                            <p>PREPARING YOUR ORDER</p>
                        </motion.div>
                    )}

                    {animationStage === 1 && (
                        <motion.div
                            key="package"
                            className="aurel-delivery-scene"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                            transition={{ duration: 0.7 }}
                        >
                            <div className="aurel-shipping-box">
                                <span>AUREL.</span>
                            </div>
                            <p>CAREFULLY PACKED FOR YOU</p>
                        </motion.div>
                    )}

                    {animationStage === 2 && (
                        <motion.div
                            key="van"
                            className="aurel-delivery-scene"
                            initial={{ opacity: 0, x: -180 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 250 }}
                            transition={{ duration: 1 }}
                        >
                            <div className="aurel-delivery-van">
                                <div className="aurel-van-body">AUREL.</div>
                                <div className="aurel-van-cabin"></div>
                                <div className="aurel-van-wheel wheel-one"></div>
                                <div className="aurel-van-wheel wheel-two"></div>
                            </div>
                            <p>ON ITS WAY TO YOU</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {animationStage === 3 && (
                    <motion.section
                        className="aurel-success-card"
                        initial={shouldReduceMotion ? false : {
                            opacity: 0,
                            y: 45,
                            scale: 0.94
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1
                        }}
                        transition={{
                            duration: 1,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >

                        {/* SUCCESS ICON */}
                        <motion.div
                            className="aurel-success-icon"
                            initial={shouldReduceMotion ? false : { scale: 0, rotate: -45 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                                type: "spring",
                                stiffness: 180,
                                damping: 12,
                                delay: 0.3
                            }}
                        >
                            <svg
                                viewBox="0 0 52 52"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <motion.path
                                    d="M8 27L20 39L45 12"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 0.8, delay: 0.7 }}
                                />
                            </svg>
                        </motion.div>

                        {/* HEADING */}
                        <motion.p
                            className="aurel-success-eyebrow"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.5 }}
                        >
                            {isCancelled
                                ? 'YOUR ORDER UPDATE'
                                : 'THANK YOU FOR CHOOSING AUREL'}
                        </motion.p>

                        <motion.h1
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.7 }}
                        >
                            {isCancelled
                                ? 'Order Cancelled.'
                                : 'Order Confirmed.'}
                        </motion.h1>

                        <motion.p
                            className="aurel-success-description"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.9 }}
                        >
                            {isCancelled
                                ? 'This order has been cancelled.'
                                : 'Your order has been placed successfully. We appreciate your purchase.'}
                        </motion.p>

                        {/* ORDER NUMBERS */}
                        <motion.div
                            className="aurel-success-order-info"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 1.1 }}
                        >
                            <span>YOUR ORDER NUMBER</span>
                            <strong>
                                {orderIds.map((orderId) => `#${orderId}`).join(', ')}
                            </strong>
                        </motion.div>

                        {/* PAYMENT */}
                        <motion.div
                            className="aurel-success-payment"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 1.3 }}
                        >
                            <span>PAYMENT METHOD</span>
                            <p>
                                {paymentMethod === 'COD'
                                    ? 'Cash on Delivery'
                                    : paymentMethod}
                            </p>
                        </motion.div>

                        {/* ORDER STATUS */}
                        {!loadingOrders && orders.length > 0 && (
                            <div className="aurel-success-order-status">
                                <span>ORDER STATUS</span>

                                {orders.map((order) => (
                                    <p key={order.id}>
                                        #{order.id} — {getStatusLabel(order.order_status)}
                                    </p>
                                ))}
                            </div>
                        )}

                        <div className="aurel-success-divider"></div>

                        {/* ORDER ITEMS */}
                        <div className="aurel-success-items-section">
                            <h2>Order Details</h2>

                            {loadingOrders ? (
                                <p>Loading your order details...</p>
                            ) : orderError ? (
                                <p>{orderError}</p>
                            ) : (
                                <>
                                    {orders.map((order) => (
                                        <div
                                            className="aurel-success-order-group"
                                            key={order.id}
                                        >
                                            <p className="aurel-success-store-name">
                                                {order.store_name || 'AUREL'}
                                                {' — '}
                                                ORDER #{order.id}
                                            </p>

                                            {(order.items || []).map((item) => (
                                                <div
                                                    className="aurel-success-item"
                                                    key={item.id}
                                                >
                                                    <div className="aurel-success-item-info">
                                                        <h3>{item.product_name}</h3>

                                                        {item.variant_id !== null && (
                                                            <div className="aurel-success-item-variant">
                                                                {item.size && (
                                                                    <span>
                                                                        Size: {item.size}
                                                                    </span>
                                                                )}

                                                                {item.colour && (
                                                                    <span>
                                                                        Colour: {item.colour}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}

                                                        <p>
                                                            Quantity: {item.quantity}
                                                        </p>

                                                        <p>
                                                            Unit price: {formatPrice(item.unit_price)}
                                                        </p>
                                                    </div>

                                                    <strong>
                                                        {formatPrice(
                                                            Number(item.unit_price) *
                                                            Number(item.quantity)
                                                        )}
                                                    </strong>
                                                </div>
                                            ))}

                                            <div className="aurel-success-order-subtotal">
                                                <span>Order Total</span>
                                                <strong>
                                                    {formatPrice(order.total_amount)}
                                                </strong>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="aurel-success-grand-total">
                                        <span>GRAND TOTAL</span>
                                        <strong>{formatPrice(grandTotal)}</strong>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* DELIVERY ADDRESS */}
                        {orders.length > 0 && (
                            <div className="aurel-success-delivery-address">
                                <h2>Delivery Address</h2>

                                <p>{orders[0].full_name}</p>
                                <p>{orders[0].phone}</p>

                                <p>
                                    {orders[0].address_line}, {orders[0].city},
                                    {' '}{orders[0].state} - {orders[0].pincode}
                                </p>
                            </div>
                        )}

                        <div className="aurel-success-divider"></div>

                        {/* CONTINUE SHOPPING */}
                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 1.5 }}
                        >
                            <motion.div
                                whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.02 }}
                                whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
                            >
                                <Link
                                    to="/home"
                                    className="aurel-success-button"
                                >
                                    CONTINUE SHOPPING ↗
                                </Link>
                            </motion.div>
                        </motion.div>

                        <motion.p
                            className="aurel-success-footer"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 1.7 }}
                        >
                            A considered purchase. Delivered with care.
                        </motion.p>
                    </motion.section>
                )}

            </main>
        </motion.div>
    );
}

export default OrderSuccess;
