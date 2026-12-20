
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyStoreDashboard } from '../../service/storeService';
import { motion, useReducedMotion } from 'framer-motion';
import './StoreOwnerDashboard.css';

function AnimatedNumber({ value, duration = 1.5 }) {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        const target = Number(String(value).replace(/[^0-9.]/g, ''));

        if (!Number.isFinite(target)) {
            setDisplayValue(0);
            return;
        }

        let startTime = null;
        let animationFrame;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;

            const progress = Math.min(
                (timestamp - startTime) / (duration * 1000),
                1
            );

            const easedProgress = 1 - Math.pow(1 - progress, 4);

            setDisplayValue(Math.floor(target * easedProgress));

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            } else {
                setDisplayValue(target);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, [value, duration]);

    return <>{displayValue.toLocaleString('en-IN')}</>;
}


function StoreOwnerDashboard() {
    const shouldReduceMotion = useReducedMotion();
    const [dashboard, setDashboard] = useState({
        total_products: 0,
        total_orders: 0,
        total_sales: 0,
        pending_orders: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await getMyStoreDashboard();

            setDashboard(response.dashboard);
        } catch (err) {
            console.error('Dashboard error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load dashboard statistics.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const stats = [
        {
            title: 'Total Products',
            value: dashboard.total_products,
            description: 'Products in your store',
            icon: '▦',
        },
        {
            title: 'Total Orders',
            value: dashboard.total_orders,
            description: 'Orders received',
            icon: '▤',
        },
        {
            title: 'Total Sales',
            value: formatCurrency(dashboard.total_sales),
            description: 'Excluding cancelled orders',
            icon: '₹',
        },
        {
            title: 'Pending Orders',
            value: dashboard.pending_orders,
            description: 'Orders awaiting processing',
            icon: '◷',
        },
    ];


    return (
        <motion.div
            className="owner-dashboard"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.7,
                ease: [0.22, 1, 0.36, 1]
            }}
        >
            {/* HEADER */}
            <header className="owner-dashboard-header">
                <div>
                    <p className="owner-dashboard-eyebrow">
                        STORE MANAGEMENT
                    </p>

                    <h1>Dashboard</h1>

                    <p className="owner-dashboard-subtitle">
                        Overview of your store's performance.
                    </p>
                </div>

                <motion.button
                    className="owner-dashboard-refresh"
                    onClick={fetchDashboard}
                    disabled={loading}
                    whileHover={shouldReduceMotion || loading ? {} : { scale: 1.04 }}
                    whileTap={shouldReduceMotion || loading ? {} : { scale: 0.96 }}
                >
                    <motion.span
                        style={{
                            display: 'inline-block',
                            marginRight: '8px'
                        }}
                        animate={
                            loading && !shouldReduceMotion
                                ? { rotate: 360 }
                                : { rotate: 0 }
                        }
                        transition={
                            loading
                                ? { duration: 1, repeat: Infinity, ease: 'linear' }
                                : { duration: 0.2 }
                        }
                    >
                        ↻
                    </motion.span>

                    {loading ? 'Refreshing...' : 'Refresh'}
                </motion.button>
            </header>

            {error && (
                <div className="owner-dashboard-error">
                    {error}
                </div>
            )}

            {/* STATISTICS */}
            <motion.section
                className="owner-dashboard-stats"
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: {},
                    visible: {
                        transition: {
                            staggerChildren: shouldReduceMotion ? 0 : 0.12
                        }
                    }
                }}
            >
                {stats.map((stat) => (
                    <motion.div
                        className="owner-stat-card"
                        key={stat.title}
                        variants={{
                            hidden: shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: 25 },
                            visible: {
                                opacity: 1,
                                y: 0,
                                transition: { duration: 0.55 }
                            }
                        }}
                    >
                        <div className="owner-stat-top">
                            <span className="owner-stat-title">
                                {stat.title}
                            </span>

                            <span className="owner-stat-icon">
                                {stat.icon}
                            </span>
                        </div>

                        <h2>
                            {loading ? '—' : <AnimatedNumber value={stat.value} />}
                        </h2>
                        <p>{stat.description}</p>
                    </motion.div>
                ))}
            </motion.section>

            {/* QUICK ACCESS */}
            <section className="owner-dashboard-section">

                <div className="owner-dashboard-section-heading">
                    <p className="owner-dashboard-eyebrow">
                        MANAGE YOUR STORE
                    </p>

                    <h2>Quick Access</h2>
                </div>

                <motion.div
                    className="owner-dashboard-actions"
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: shouldReduceMotion ? 0 : 0.15
                            }
                        }
                    }}
                >
                    <motion.div
                        variants={{
                            hidden: {
                                opacity: shouldReduceMotion ? 1 : 0,
                                y: shouldReduceMotion ? 0 : 25
                            },
                            visible: { opacity: 1, y: 0 }
                        }}
                        whileHover={
                            shouldReduceMotion
                                ? {}
                                : {
                                    y: -9,
                                    scale: 1.025,
                                    transition: {
                                        duration: 0.35,
                                        ease: [0.22, 1, 0.36, 1]
                                    }
                                }
                        }
                        whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                        transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >
                        <Link to="/admin/products" className="owner-action-card">
                            <span>01</span>
                            <h3>Products</h3>
                            <p>Add, edit and manage your products.</p>
                            <span className="owner-action-arrow">↗</span>
                        </Link>
                    </motion.div>

                    <motion.div
                        variants={{
                            hidden: {
                                opacity: shouldReduceMotion ? 1 : 0,
                                y: shouldReduceMotion ? 0 : 25
                            },
                            visible: { opacity: 1, y: 0 }
                        }}
                        whileHover={
                            shouldReduceMotion
                                ? {}
                                : {
                                    y: -9,
                                    scale: 1.025,
                                    transition: {
                                        duration: 0.35,
                                        ease: [0.22, 1, 0.36, 1]
                                    }
                                }
                        }
                        whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                        transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >
                        <Link to="/admin/orders" className="owner-action-card">
                            <span>02</span>
                            <h3>Orders</h3>
                            <p>View orders and update their status.</p>
                            <span className="owner-action-arrow">↗</span>
                        </Link>
                    </motion.div>

                    <motion.div
                        variants={{
                            hidden: {
                                opacity: shouldReduceMotion ? 1 : 0,
                                y: shouldReduceMotion ? 0 : 25
                            },
                            visible: { opacity: 1, y: 0 }
                        }}
                        whileHover={
                            shouldReduceMotion
                                ? {}
                                : {
                                    y: -9,
                                    scale: 1.025,
                                    transition: {
                                        duration: 0.35,
                                        ease: [0.22, 1, 0.36, 1]
                                    }
                                }
                        }
                        whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                        transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >
                        <Link to="/admin/categories" className="owner-action-card">
                            <span>03</span>
                            <h3>Categories</h3>
                            <p>Organize your store's product categories.</p>
                            <span className="owner-action-arrow">↗</span>
                        </Link>
                    </motion.div>

                    <motion.div
                        variants={{
                            hidden: {
                                opacity: shouldReduceMotion ? 1 : 0,
                                y: shouldReduceMotion ? 0 : 25
                            },
                            visible: { opacity: 1, y: 0 }
                        }}
                        whileHover={
                            shouldReduceMotion
                                ? {}
                                : {
                                    y: -9,
                                    scale: 1.025,
                                    transition: {
                                        duration: 0.35,
                                        ease: [0.22, 1, 0.36, 1]
                                    }
                                }
                        }
                        whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                        transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >
                        <Link to="/owner/settings" className="owner-action-card">
                            <span>04</span>
                            <h3>Store Settings</h3>
                            <p>Manage your store information and preferences.</p>
                            <span className="owner-action-arrow">↗</span>
                        </Link>
                    </motion.div>
                </motion.div>
            </section>

            {/* FOOTER NOTE */}
            <p className="owner-dashboard-note">
                Sales represent non-cancelled order value.
                COD payments are collected by the store owner.
            </p>

        </motion.div>
    );

}

export default StoreOwnerDashboard;
