
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrderDetails } from '../service/orderService';
import './OrderDetails.css';

function OrderDetails() {
    const { id, storeSlug } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const storeHome = storeSlug ? `/store/${storeSlug}` : '/home';
    const ordersPage = storeSlug
        ? `/store/${storeSlug}/my-orders`
        : '/my-orders';

    const formatPrice = (amount) =>
        `₹${Number(amount || 0).toLocaleString('en-IN')}`;

    const formatDate = (date) =>
        date
            ? new Date(date).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            })
            : 'N/A';

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                setError('');
                const data = await getOrderDetails(id);
                setOrder(data.order || data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load order details'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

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
            <div className="aurel-detail-loading">
                <div>AUREL</div>
                <span />
                <p>Preparing your order details...</p>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="aurel-detail-error-page">
                <Link to={storeHome} className="aurel-detail-error-logo">
                    AUREL
                </Link>

                <div className="aurel-detail-error-content">
                    <span>ORDER INFORMATION</span>
                    <h1>Something went wrong.</h1>
                    <p>{error || 'Order not found'}</p>

                    <Link to={ordersPage}>
                        BACK TO MY ORDERS →
                    </Link>
                </div>
            </div>
        );
    }

    const items = order.items || order.orderItems || [];

    return (
        <div className="aurel-order-details-page">

            <header className="aurel-detail-header">
                <Link to={storeHome} className="aurel-detail-logo">
                    AUREL
                    <span>THE ART OF REFINED LIVING</span>
                </Link>

                <Link to={ordersPage} className="aurel-detail-back">
                    ← MY ORDERS
                </Link>
            </header>

            <main className="aurel-detail-main">

                <div className="aurel-detail-breadcrumb">
                    <Link to={storeHome}>HOME</Link>
                    <span>/</span>
                    <Link to={ordersPage}>MY ORDERS</Link>
                    <span>/</span>
                    <span>ORDER #{order.id}</span>
                </div>

                <section className="aurel-detail-hero">
                    <div>
                        <p className="aurel-detail-eyebrow">
                            YOUR PURCHASE, YOUR STORY
                        </p>

                        <h1>Order Details<span>.</span></h1>

                        <p>
                            Thank you for choosing AUREL. Here's everything
                            about your purchase.
                        </p>
                    </div>

                    <div className="aurel-detail-order-number">
                        <span>ORDER NUMBER</span>
                        <strong>#{order.id}</strong>
                    </div>
                </section>

                <section className="aurel-detail-status-card">
                    <div className="aurel-detail-status-info">
                        <span>ORDER STATUS</span>

                        <div className={`aurel-detail-status ${getStatusClass(order.order_status)}`}>
                            <i />
                            {order.order_status || 'Pending'}
                        </div>
                    </div>

                    <div className="aurel-detail-status-info">
                        <span>ORDER DATE</span>
                        <strong>{formatDate(order.created_at)}</strong>
                    </div>

                    <div className="aurel-detail-status-info">
                        <span>PAYMENT METHOD</span>
                        <strong>{order.payment_method || 'N/A'}</strong>
                    </div>
                </section>

                <div className="aurel-detail-content-grid">

                    <div className="aurel-detail-left">

                        <section className="aurel-detail-panel">
                            <div className="aurel-detail-panel-heading">
                                <div>
                                    <span>YOUR SELECTION</span>
                                    <h2>Ordered Products</h2>
                                </div>

                                <span className="aurel-detail-item-count">
                                    {items.length} {items.length === 1 ? 'ITEM' : 'ITEMS'}
                                </span>
                            </div>

                            {items.length === 0 ? (
                                <p className="aurel-detail-no-items">
                                    No order items found.
                                </p>
                            ) : (
                                <div className="aurel-detail-products">
                                    {items.map((item, index) => (
                                        <article
                                            className="aurel-detail-product"
                                            key={item.id || index}
                                        >
                                            <div className="aurel-detail-product-visual">
                                                <svg viewBox="0 0 40 40" fill="none">
                                                    <path
                                                        d="M12 13h16l2 21H10l2-21Z"
                                                        stroke="currentColor"
                                                        strokeWidth="1.2"
                                                    />
                                                    <path
                                                        d="M15 15V11a5 5 0 0 1 10 0v4"
                                                        stroke="currentColor"
                                                        strokeWidth="1.2"
                                                    />
                                                </svg>
                                            </div>

                                            <div className="aurel-detail-product-info">
                                                <h3>{item.product_name}</h3>

                                                {item.variant_id !== null &&
                                                    item.variant_id !== undefined && (
                                                        <p>
                                                            Size: {item.size || 'N/A'}
                                                            <span> · </span>
                                                            Colour: {item.colour || 'N/A'}
                                                        </p>
                                                    )}

                                                <p>Quantity: {item.quantity}</p>

                                                <span>
                                                    Unit price: {formatPrice(item.unit_price)}
                                                </span>
                                            </div>

                                            <div className="aurel-detail-product-total">
                                                {formatPrice(
                                                    Number(item.unit_price) *
                                                    Number(item.quantity)
                                                )}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="aurel-detail-panel">
                            <div className="aurel-detail-panel-heading">
                                <div>
                                    <span>DELIVERY INFORMATION</span>
                                    <h2>Shipping Address</h2>
                                </div>

                                <div className="aurel-detail-address-icon">
                                    <svg viewBox="0 0 24 24" fill="none">
                                        <path
                                            d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                        />
                                        <circle
                                            cx="12"
                                            cy="10"
                                            r="2.5"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                        />
                                    </svg>
                                </div>
                            </div>

                            <div className="aurel-detail-address">
                                <h3>{order.full_name || 'Customer'}</h3>
                                <p>{order.phone || 'N/A'}</p>

                                <p className="aurel-detail-address-text">
                                    {[
                                        order.address_line,
                                        order.city,
                                        order.state
                                    ].filter(Boolean).join(', ')}
                                    {order.pincode ? ` - ${order.pincode}` : ''}
                                </p>
                            </div>
                        </section>

                    </div>

                    <aside className="aurel-detail-summary">
                        <p className="aurel-detail-eyebrow">
                            PURCHASE SUMMARY
                        </p>

                        <h2>Order Summary</h2>

                        <div className="aurel-detail-summary-row">
                            <span>Store</span>
                            <strong>{order.store_name || 'AUREL'}</strong>
                        </div>

                        <div className="aurel-detail-summary-row">
                            <span>Products</span>
                            <strong>{items.length}</strong>
                        </div>

                        <div className="aurel-detail-summary-row">
                            <span>Total quantity</span>
                            <strong>
                                {items.reduce(
                                    (total, item) => total + Number(item.quantity || 0),
                                    0
                                )}
                            </strong>
                        </div>

                        <div className="aurel-detail-summary-row">
                            <span>Payment</span>
                            <strong>{order.payment_method || 'N/A'}</strong>
                        </div>

                        <div className="aurel-detail-summary-total">
                            <span>ORDER TOTAL</span>
                            <strong>{formatPrice(order.total_amount)}</strong>
                        </div>

                        <div className="aurel-detail-summary-note">
                            <span>✦</span>
                            <p>
                                Thank you for being part of the AUREL experience.
                            </p>
                        </div>

                        <Link to={ordersPage} className="aurel-detail-orders-button">
                            VIEW ALL ORDERS →
                        </Link>
                    </aside>

                </div>

            </main>



        </div>
    );
}

export default OrderDetails;
