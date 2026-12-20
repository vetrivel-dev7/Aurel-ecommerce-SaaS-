
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    getMyOrders,
    getOrderDetails,
    cancelMyOrder
} from '../service/orderService';
import './MyOrders.css';

function MyOrders() {
    const { storeSlug } = useParams();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancellingId, setCancellingId] = useState(null);

    const storeHome = storeSlug ? `/store/${storeSlug}` : '/home';

    const formatPrice = (amount) =>
        `₹${Number(amount || 0).toLocaleString('en-IN')}`;

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });

    const fetchOrders = async () => {
        try {
            setError('');

            const data = await getMyOrders();
            const allOrders = data.orders || [];

            const filteredOrders = storeSlug
                ? allOrders.filter(
                    (order) => order.store_slug === storeSlug
                )
                : allOrders;

            const detailedOrders = await Promise.all(
                filteredOrders.map(async (order) => {
                    try {
                        const details = await getOrderDetails(order.id);

                        return {
                            ...order,
                            items: details.order?.items || []
                        };
                    } catch {
                        return { ...order, items: [] };
                    }
                })
            );

            setOrders(detailedOrders);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your orders'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [storeSlug]);

    const handleCancelOrder = async (orderId) => {
        const confirmCancel = window.confirm(
            'Are you sure you want to cancel this order?'
        );

        if (!confirmCancel) return;

        try {
            setCancellingId(orderId);
            await cancelMyOrder(orderId);
            await fetchOrders();
            alert('Order cancelled successfully');
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to cancel order'
            );
        } finally {
            setCancellingId(null);
        }
    };

    const getStatusClass = (status) => {
        const value = String(status || '').toLowerCase();

        if (value === 'delivered') return 'delivered';
        if (value === 'shipped') return 'shipped';
        if (value === 'confirmed') return 'confirmed';
        if (value === 'cancelled') return 'cancelled';

        return 'pending';
    };

    if (loading) {
        return (
            <div className="aurel-orders-loading">
                <div className="aurel-loading-mark">AUREL</div>
                <div className="aurel-loading-line" />
                <p>Preparing your orders...</p>
            </div>
        );
    }

    return (
        <div className="aurel-orders-page">

            <header className="aurel-orders-header">
                <Link to={storeHome} className="aurel-orders-logo">
                    AUREL
                    <span>THE ART OF REFINED LIVING</span>
                </Link>

                <Link to={storeHome} className="aurel-orders-back">
                    <span>←</span> CONTINUE SHOPPING
                </Link>
            </header>

            <main className="aurel-orders-main">

                <section className="aurel-orders-hero">
                    <div>
                        <p className="aurel-orders-eyebrow">
                            YOUR PERSONAL COLLECTION
                        </p>

                        <h1>My Orders<span>.</span></h1>

                        <p className="aurel-orders-description">
                            Every purchase, thoughtfully brought together
                            in one place.
                        </p>
                    </div>

                    <div className="aurel-orders-count">
                        <span>{orders.length.toString().padStart(2, '0')}</span>
                        <small>ORDERS PLACED</small>
                    </div>
                </section>

                <div className="aurel-orders-divider" />

                {error && (
                    <div className="aurel-orders-error">
                        <p>{error}</p>
                        <button onClick={fetchOrders}>TRY AGAIN</button>
                    </div>
                )}

                {!error && orders.length === 0 ? (
                    <section className="aurel-orders-empty">
                        <div className="aurel-empty-icon">
                            <svg viewBox="0 0 64 64" fill="none">
                                <path d="M12 21h40l-4 34H16l-4-34Z"
                                    stroke="currentColor" strokeWidth="1.5" />
                                <path d="M23 24v-7a9 9 0 0 1 18 0v7"
                                    stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                        </div>

                        <p className="aurel-orders-eyebrow">
                            NOTHING HERE YET
                        </p>

                        <h2>Your story starts here.</h2>

                        <p>
                            Your orders will appear here once you discover
                            something exceptional.
                        </p>

                        <Link to={storeHome}>
                            EXPLORE COLLECTION <span>→</span>
                        </Link>
                    </section>
                ) : (
                    !error && (
                        <section className="aurel-orders-list">

                            <div className="aurel-orders-list-heading">
                                <h2>Order History</h2>
                                <span>{orders.length} ORDERS</span>
                            </div>

                            {orders.map((order) => (
                                <article
                                    className="aurel-order-card"
                                    key={order.id}
                                >
                                    <div className="aurel-order-top">

                                        <div className="aurel-order-reference">
                                            <span>ORDER REFERENCE</span>
                                            <h3>#{order.id}</h3>
                                            <p>
                                                Placed on {formatDate(order.created_at)}
                                            </p>
                                        </div>

                                        <div className="aurel-order-summary">
                                            <span>ORDER TOTAL</span>
                                            <h3>{formatPrice(order.total_amount)}</h3>
                                            <p>
                                                {order.payment_method || 'Payment'}
                                            </p>
                                        </div>

                                        <div className="aurel-order-status-wrap">
                                            <span>ORDER STATUS</span>
                                            <div className={`aurel-order-status ${getStatusClass(order.order_status)}`}>
                                                <i />
                                                {order.order_status || 'Pending'}
                                            </div>
                                        </div>

                                    </div>

                                    <div className="aurel-order-store">
                                        <span>STORE</span>
                                        <strong>{order.store_name || 'AUREL'}</strong>
                                    </div>

                                    {order.items?.length > 0 && (
                                        <div className="aurel-order-items">

                                            <div className="aurel-order-items-heading">
                                                <h4>YOUR ITEMS</h4>
                                                <span>
                                                    {order.items.length} {order.items.length === 1 ? 'ITEM' : 'ITEMS'}
                                                </span>
                                            </div>

                                            {order.items.map((item) => (
                                                <div
                                                    className="aurel-order-item"
                                                    key={item.id}
                                                >
                                                    <div className="aurel-order-item-image">
                                                        <svg viewBox="0 0 40 40" fill="none">
                                                            <path d="M12 13h16l2 21H10l2-21Z"
                                                                stroke="currentColor" strokeWidth="1.2" />
                                                            <path d="M15 15V11a5 5 0 0 1 10 0v4"
                                                                stroke="currentColor" strokeWidth="1.2" />
                                                        </svg>
                                                    </div>

                                                    <div className="aurel-order-item-info">
                                                        <h5>{item.product_name}</h5>

                                                        {item.variant_id !== null &&
                                                            item.variant_id !== undefined && (
                                                                <p>
                                                                    Size: {item.size || 'N/A'}
                                                                    <span> · </span>
                                                                    Colour: {item.colour || 'N/A'}
                                                                </p>
                                                            )}

                                                        <p>Quantity: {item.quantity}</p>
                                                    </div>

                                                    <div className="aurel-order-item-price">
                                                        {formatPrice(
                                                            Number(item.unit_price) *
                                                            Number(item.quantity)
                                                        )}
                                                    </div>
                                                </div>
                                            ))}

                                        </div>
                                    )}

                                    <div className="aurel-order-footer">

                                        <Link
                                            to={
                                                storeSlug
                                                    ? `/store/${storeSlug}/orders/${order.id}`
                                                    : `/orders/${order.id}`
                                            }
                                            className="aurel-order-details-link"
                                        >
                                            VIEW ORDER DETAILS <span>→</span>
                                        </Link>

                                        {order.order_status === 'pending' && (
                                            <button
                                                className="aurel-order-cancel"
                                                onClick={() => handleCancelOrder(order.id)}
                                                disabled={cancellingId === order.id}
                                            >
                                                {cancellingId === order.id
                                                    ? 'CANCELLING...'
                                                    : 'CANCEL ORDER'}
                                            </button>
                                        )}

                                    </div>
                                </article>
                            ))}

                        </section>
                    )
                )}

            </main>



        </div>
    );
}

export default MyOrders;
