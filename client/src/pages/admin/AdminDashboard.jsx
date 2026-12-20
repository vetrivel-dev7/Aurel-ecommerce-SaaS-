
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllOrders } from '../../service/orderService';
import './AdminDashboard.css';

const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN', {
        maximumFractionDigits: 0,
    })}`;

const formatDate = (date) => {
    if (!date) return '—';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '—';

    return parsedDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const statusLabels = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
};

function AdminDashboard() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchOrders = async () => {
        try {
            setError('');
            const data = await getAllOrders();
            setOrders(data.orders || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load dashboard data.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const stats = useMemo(() => {
        const activeOrders = orders.filter(
            (order) => order.order_status !== 'cancelled'
        );

        const revenue = activeOrders.reduce(
            (total, order) => total + Number(order.total_amount || 0),
            0
        );

        return {
            totalOrders: orders.length,
            revenue,
            pending: orders.filter(
                (order) => order.order_status === 'pending'
            ).length,
            delivered: orders.filter(
                (order) => order.order_status === 'delivered'
            ).length,
            cancelled: orders.filter(
                (order) => order.order_status === 'cancelled'
            ).length,
            inProgress: orders.filter(
                (order) =>
                    ['pending', 'confirmed', 'shipped'].includes(
                        order.order_status
                    )
            ).length,
            averageOrder: activeOrders.length
                ? revenue / activeOrders.length
                : 0,
        };
    }, [orders]);

    const monthlyRevenue = useMemo(() => {
        const now = new Date();

        const months = Array.from({ length: 6 }, (_, index) => {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - (5 - index),
                1
            );

            return {
                key: `${date.getFullYear()}-${date.getMonth()}`,
                label: date.toLocaleDateString('en-IN', {
                    month: 'short',
                }),
                revenue: 0,
            };
        });

        orders.forEach((order) => {
            if (order.order_status === 'cancelled' || !order.created_at) {
                return;
            }

            const date = new Date(order.created_at);

            if (Number.isNaN(date.getTime())) return;

            const key = `${date.getFullYear()}-${date.getMonth()}`;
            const month = months.find((item) => item.key === key);

            if (month) {
                month.revenue += Number(order.total_amount || 0);
            }
        });

        const maxRevenue = Math.max(
            ...months.map((month) => month.revenue),
            1
        );

        return months.map((month) => ({
            ...month,
            height: (month.revenue / maxRevenue) * 100,
        }));
    }, [orders]);

    const recentOrders = useMemo(() => {
        return [...orders]
            .sort((a, b) => {
                return (
                    new Date(b.created_at || 0).getTime() -
                    new Date(a.created_at || 0).getTime()
                );
            })
            .slice(0, 6);
    }, [orders]);

    const statusBreakdown = [
        {
            label: 'Pending',
            count: stats.pending,
            className: 'pending',
        },
        {
            label: 'Delivered',
            count: stats.delivered,
            className: 'delivered',
        },
        {
            label: 'Cancelled',
            count: stats.cancelled,
            className: 'cancelled',
        },
    ];

    return (
        <div className="aurel-admin">

            {/* SIDEBAR */}
            <aside className="aurel-admin-sidebar">
                <Link to="/home" className="aurel-admin-brand">
                    AUREL<span>.</span>
                    <small>STORE MANAGEMENT</small>
                </Link>

                <div className="aurel-admin-nav-label">
                    WORKSPACE
                </div>

                <nav className="aurel-admin-nav">
                    <Link to="/admin/dashboard" className="active">
                        <span className="aurel-admin-nav-icon">◫</span>
                        Overview
                    </Link>

                    <Link to="/admin/orders">
                        <span className="aurel-admin-nav-icon">▤</span>
                        Orders
                    </Link>

                    <Link to="/admin/products">
                        <span className="aurel-admin-nav-icon">◇</span>
                        Products
                    </Link>

                    <Link to="/admin/categories">
                        <span className="aurel-admin-nav-icon">▦</span>
                        Categories
                    </Link>
                </nav>

                <div className="aurel-admin-sidebar-bottom">
                    <span className="aurel-admin-live-dot"></span>
                    Store management
                    <Link to="/home">View storefront ↗</Link>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="aurel-admin-main">

                <header className="aurel-admin-topbar">
                    <div>
                        <p className="aurel-admin-breadcrumb">
                            WORKSPACE / OVERVIEW
                        </p>
                        <h1>Dashboard</h1>
                        <p className="aurel-admin-subtitle">
                            A clear view of your store's performance.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="aurel-admin-refresh"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        ↻ <span>Refresh data</span>
                    </button>
                </header>

                {error && (
                    <div className="aurel-admin-error">
                        {error}
                        <button onClick={fetchOrders}>Try again</button>
                    </div>
                )}

                {loading ? (
                    <div className="aurel-admin-loading">
                        <span className="aurel-admin-spinner"></span>
                        Preparing your store overview...
                    </div>
                ) : (
                    <>
                        {/* KPI CARDS */}
                        <section className="aurel-admin-stats">

                            <article className="aurel-admin-stat-card revenue-card">
                                <div className="aurel-admin-stat-top">
                                    <span>TOTAL REVENUE</span>
                                    <span className="aurel-admin-stat-icon">₹</span>
                                </div>
                                <h2>{formatCurrency(stats.revenue)}</h2>
                                <p>From non-cancelled orders</p>
                            </article>

                            <article className="aurel-admin-stat-card">
                                <div className="aurel-admin-stat-top">
                                    <span>TOTAL ORDERS</span>
                                    <span className="aurel-admin-stat-icon">▤</span>
                                </div>
                                <h2>{stats.totalOrders}</h2>
                                <p>All orders received</p>
                            </article>

                            <article className="aurel-admin-stat-card">
                                <div className="aurel-admin-stat-top">
                                    <span>IN PROGRESS</span>
                                    <span className="aurel-admin-stat-icon">◷</span>
                                </div>
                                <h2>{stats.inProgress}</h2>
                                <p>Pending, confirmed and shipped</p>
                            </article>

                            <article className="aurel-admin-stat-card">
                                <div className="aurel-admin-stat-top">
                                    <span>DELIVERED</span>
                                    <span className="aurel-admin-stat-icon">✓</span>
                                </div>
                                <h2>{stats.delivered}</h2>
                                <p>Successfully completed orders</p>
                            </article>

                        </section>

                        {/* ANALYTICS */}
                        <section className="aurel-admin-analytics">

                            <div className="aurel-admin-panel aurel-admin-revenue-panel">
                                <div className="aurel-admin-panel-heading">
                                    <div>
                                        <p>PERFORMANCE</p>
                                        <h2>Revenue overview</h2>
                                    </div>
                                    <span>LAST 6 MONTHS</span>
                                </div>

                                <div className="aurel-admin-chart">
                                    {monthlyRevenue.map((month) => (
                                        <div
                                            className="aurel-admin-chart-column"
                                            key={month.key}
                                        >
                                            <div className="aurel-admin-chart-value">
                                                {month.revenue > 0
                                                    ? formatCurrency(month.revenue)
                                                    : ''}
                                            </div>

                                            <div className="aurel-admin-chart-bar-area">
                                                <div
                                                    className="aurel-admin-chart-bar"
                                                    style={{
                                                        height: `${month.height}%`,
                                                    }}
                                                    title={`${month.label}: ${formatCurrency(month.revenue)}`}
                                                ></div>
                                            </div>

                                            <span>{month.label}</span>
                                        </div>
                                    ))}
                                </div>

                                <p className="aurel-admin-chart-note">
                                    Monthly revenue based on available order dates.
                                    Cancelled orders are excluded.
                                </p>
                            </div>

                            <div className="aurel-admin-panel aurel-admin-status-panel">
                                <div className="aurel-admin-panel-heading">
                                    <div>
                                        <p>ORDER MANAGEMENT</p>
                                        <h2>Order status</h2>
                                    </div>
                                </div>

                                <div className="aurel-admin-status-total">
                                    <strong>{stats.totalOrders}</strong>
                                    <span>Total orders</span>
                                </div>

                                <div className="aurel-admin-status-list">
                                    {statusBreakdown.map((status) => (
                                        <div
                                            className="aurel-admin-status-row"
                                            key={status.label}
                                        >
                                            <span className={`aurel-admin-status-dot ${status.className}`}></span>
                                            <span>{status.label}</span>
                                            <strong>{status.count}</strong>
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    to="/admin/orders"
                                    className="aurel-admin-panel-link"
                                >
                                    Manage all orders ↗
                                </Link>
                            </div>

                        </section>

                        {/* RECENT ORDERS */}
                        <section className="aurel-admin-panel aurel-admin-recent-panel">

                            <div className="aurel-admin-panel-heading">
                                <div>
                                    <p>YOUR STORE ACTIVITY</p>
                                    <h2>Recent orders</h2>
                                </div>

                                <Link to="/admin/orders">
                                    VIEW ALL ORDERS ↗
                                </Link>
                            </div>

                            {recentOrders.length === 0 ? (
                                <div className="aurel-admin-empty">
                                    <span>◇</span>
                                    <h3>No orders yet</h3>
                                    <p>
                                        New customer orders will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="aurel-admin-table-wrap">
                                    <table className="aurel-admin-table">
                                        <thead>
                                            <tr>
                                                <th>ORDER</th>
                                                <th>CUSTOMER</th>
                                                <th>DATE</th>
                                                <th>AMOUNT</th>
                                                <th>STATUS</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {recentOrders.map((order) => (
                                                <tr key={order.id}>
                                                    <td className="aurel-admin-order-id">
                                                        #{order.id}
                                                    </td>

                                                    <td>
                                                        {order.full_name || 'Customer'}
                                                    </td>

                                                    <td>
                                                        {formatDate(order.created_at)}
                                                    </td>

                                                    <td className="aurel-admin-order-amount">
                                                        {formatCurrency(order.total_amount)}
                                                    </td>

                                                    <td>
                                                        <span className={`aurel-admin-badge ${order.order_status || 'pending'}`}>
                                                            {statusLabels[order.order_status] || order.order_status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                        </section>

                        {/* BOTTOM SUMMARY */}
                        <section className="aurel-admin-bottom-grid">

                            <div className="aurel-admin-summary-card">
                                <p>AVERAGE ORDER VALUE</p>
                                <h2>{formatCurrency(stats.averageOrder)}</h2>
                                <span>Average across non-cancelled orders</span>
                            </div>

                            <div className="aurel-admin-summary-card">
                                <p>CANCELLED ORDERS</p>
                                <h2>{stats.cancelled}</h2>
                                <span>Orders marked as cancelled</span>
                            </div>

                            <Link
                                to="/admin/products"
                                className="aurel-admin-action-card"
                            >
                                <span>PRODUCT MANAGEMENT</span>
                                <h2>Manage your catalogue</h2>
                                <p>Add, update and organise store products.</p>
                                <strong>OPEN PRODUCTS ↗</strong>
                            </Link>

                        </section>
                    </>
                )}

                <footer className="aurel-admin-footer">
                    <span>AUREL. STORE MANAGEMENT</span>
                    <span>Store overview</span>
                </footer>

            </main>
        </div>
    );
}

export default AdminDashboard;
