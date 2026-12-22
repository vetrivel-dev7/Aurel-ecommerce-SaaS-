
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getStoreBySlug } from '../service/storeService';
import { getMyCart } from '../service/cartService';
import { getMyAddresses } from '../service/addressService';
import { placeOrder } from '../service/orderService';

function Checkout() {
    const shouldReduceMotion = useReducedMotion();
    const navigate = useNavigate();
    const { storeSlug } = useParams();

    const [storeId, setStoreId] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState('');

    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [error, setError] = useState('');

    const storeBase = `/store/${storeSlug || 'aurel'}`;
    const homeLink = storeSlug ? storeBase : '/home';
    const cartLink = `${storeBase}/cart`;

    // FETCH CURRENT STORE
    useEffect(() => {
        let isActive = true;

        const fetchStore = async () => {
            try {
                const slug = storeSlug || 'aurel';
                const store = await getStoreBySlug(slug);

                if (isActive) {
                    setStoreId(store.id);
                }
            } catch (err) {
                console.error('Store fetch error:', err);

                if (isActive) {
                    setError('Unable to load store.');
                    setLoading(false);
                }
            }
        };

        setLoading(true);
        setStoreId(null);
        setError('');

        fetchStore();

        return () => {
            isActive = false;
        };
    }, [storeSlug]);

    // FETCH CART AND ADDRESS DATA
    useEffect(() => {
        if (!storeId) return;

        let isActive = true;

        const fetchCheckoutData = async () => {
            try {
                const [cartData, addressData] = await Promise.all([
                    getMyCart(storeId),
                    getMyAddresses(),
                ]);

                if (isActive) {
                    setCartItems(cartData.cartItems || []);
                    setAddresses(addressData.addresses || []);
                }
            } catch (err) {
                if (isActive) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load checkout details'
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        fetchCheckoutData();

        return () => {
            isActive = false;
        };
    }, [storeId]);

    // TOTAL PRICE
    const totalPrice = cartItems.reduce(
        (total, item) =>
            total + Number(item.price) * Number(item.quantity),
        0
    );

    // PRICE FORMAT
    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    // PLACE STORE-SPECIFIC ORDER
    const handlePlaceOrder = async () => {
        if (!storeId) {
            setError('Store information is missing.');
            return;
        }

        if (!selectedAddress) {
            setError('Please select a delivery address');
            return;
        }

        if (cartItems.length === 0) {
            setError('Your cart is empty');
            return;
        }

        try {
            setPlacingOrder(true);
            setError('');

            const data = await placeOrder(
                Number(selectedAddress),
                storeId
            );

            const orderIds = data.order_ids || [data.order_id];

            navigate(`/order-success/${orderIds.join(',')}`);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to place order'
            );
        } finally {
            setPlacingOrder(false);
        }
    };

    // LOADING SCREEN
    if (loading) {
        return (
            <div className="aurel-checkout-page">
                <nav className="aurel-checkout-nav">
                    <Link
                        to={homeLink}
                        className="aurel-checkout-logo"
                    >
                        AUREL<span>.</span>
                    </Link>

                    <div className="aurel-checkout-nav-links">
                        <Link to={homeLink}>HOME</Link>
                        <Link to={cartLink}>CART</Link>
                    </div>
                </nav>

                <div className="aurel-checkout-loading">
                    <span className="aurel-checkout-spinner"></span>
                    <p>Preparing your checkout...</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            className="aurel-checkout-page"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
        >
            {/* NAVBAR */}
            <nav className="aurel-checkout-nav">
                <Link
                    to={homeLink}
                    className="aurel-checkout-logo"
                >
                    AUREL<span>.</span>
                </Link>

                <div className="aurel-checkout-nav-links">
                    <Link to={homeLink}>HOME</Link>
                    <Link to={cartLink}>CART ↗</Link>
                </div>
            </nav>

            <main className="aurel-checkout-main">

                {/* HEADING */}
                <motion.section
                    className="aurel-checkout-heading"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.9,
                        delay: 0.2,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                >
                    <p>THE FINAL STEP</p>
                    <h1>Checkout</h1>
                    <span>
                        Review your selection and complete your order.
                    </span>
                </motion.section>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            className="aurel-checkout-error"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            <span>!</span>
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="aurel-checkout-grid">

                    {/* DELIVERY ADDRESS */}
                    <motion.section
                        className="aurel-checkout-section"
                        initial={shouldReduceMotion ? false : { opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                            duration: 1,
                            delay: 0.35,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >
                        <div className="aurel-checkout-section-heading">
                            <div>
                                <p>01 — DELIVERY</p>
                                <h2>Delivery Address</h2>
                            </div>
                        </div>

                        {addresses.length === 0 ? (
                            <div className="aurel-checkout-no-address">
                                <p>No saved addresses found.</p>

                                <Link to="/addresses">
                                    ADD NEW ADDRESS ↗
                                </Link>
                            </div>
                        ) : (
                            <div className="aurel-checkout-address-list">
                                {addresses.map((address) => (
                                    <label
                                        key={address.id}
                                        className={`aurel-checkout-address ${selectedAddress === String(address.id)
                                            ? 'is-selected'
                                            : ''
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="address"
                                            value={address.id}
                                            checked={
                                                selectedAddress === String(address.id)
                                            }
                                            onChange={(e) =>
                                                setSelectedAddress(e.target.value)
                                            }
                                        />

                                        <span className="aurel-checkout-radio"></span>

                                        <div className="aurel-checkout-address-details">
                                            <h3>{address.full_name}</h3>
                                            <p>{address.phone}</p>

                                            <p className="aurel-checkout-address-text">
                                                {address.address_line}, {address.city},
                                                {' '}{address.state} - {address.pincode}
                                            </p>
                                        </div>

                                        {selectedAddress === String(address.id) && (
                                            <span className="aurel-checkout-selected-label">
                                                SELECTED
                                            </span>
                                        )}
                                    </label>
                                ))}
                            </div>
                        )}

                        <Link
                            to="/addresses"
                            className="aurel-checkout-manage-link"
                        >
                            MANAGE ADDRESSES ↗
                        </Link>
                    </motion.section>

                    {/* ORDER SUMMARY */}
                    <motion.section
                        className="aurel-checkout-section aurel-checkout-summary"
                        initial={shouldReduceMotion ? false : { opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                            duration: 1,
                            delay: 0.5,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    >
                        <div className="aurel-checkout-section-heading">
                            <div>
                                <p>02 — YOUR SELECTION</p>
                                <h2>Order Summary</h2>
                            </div>

                            <span className="aurel-checkout-item-count">
                                {cartItems.length} ITEMS
                            </span>
                        </div>

                        {cartItems.length === 0 ? (
                            <div className="aurel-checkout-empty">
                                <p>Your shopping bag is empty.</p>

                                <Link to={homeLink}>
                                    EXPLORE COLLECTION ↗
                                </Link>
                            </div>
                        ) : (
                            <div className="aurel-checkout-items">
                                {cartItems.map((item) => {
                                    const variantId = item.variant_id ?? null;

                                    return (
                                        <motion.div
                                            key={`${item.store_id}-${item.product_id}-${variantId ?? 'default'}`}
                                            className="aurel-checkout-item"
                                            initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.6,
                                                ease: [0.22, 1, 0.36, 1]
                                            }}
                                        >
                                            <div className="aurel-checkout-item-image">
                                                {item.image_url ? (
                                                    <img
                                                        src={
                                                            item.image_url?.startsWith('http://localhost:5000')
                                                                ? item.image_url.replace(
                                                                    'http://localhost:5000',
                                                                    'https://aurel-ecommerce-saas.onrender.com'
                                                                )
                                                                : item.image_url?.startsWith('http')
                                                                    ? item.image_url
                                                                    : item.image_url
                                                                        ? `${import.meta.env.PROD
                                                                            ? 'https://aurel-ecommerce-saas.onrender.com'
                                                                            : 'http://localhost:5000'
                                                                        }/${item.image_url.replace(/^\/+/, '')}`
                                                                        : ''
                                                        }
                                                        alt={item.name}
                                                    />
                                                ) : (
                                                    <span>No Image</span>
                                                )}
                                            </div>

                                            <div className="aurel-checkout-item-info">
                                                <h3>{item.name}</h3>

                                                {variantId !== null && (
                                                    <div className="aurel-checkout-item-variant">
                                                        {item.size && (
                                                            <p>Size: {item.size}</p>
                                                        )}

                                                        {item.colour && (
                                                            <p>Colour: {item.colour}</p>
                                                        )}
                                                    </div>
                                                )}

                                                <p>Quantity: {item.quantity}</p>
                                            </div>

                                            <span className="aurel-checkout-item-price">
                                                {formatPrice(
                                                    Number(item.price) * Number(item.quantity)
                                                )}
                                            </span>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="aurel-checkout-total">
                            <span>Total</span>
                            <strong>{formatPrice(totalPrice)}</strong>
                        </div>

                        <div className="aurel-checkout-payment">
                            <span>PAYMENT METHOD</span>
                            <p>Cash on Delivery (COD)</p>
                        </div>

                        <motion.button
                            type="button"
                            onClick={handlePlaceOrder}
                            disabled={
                                placingOrder ||
                                !storeId ||
                                cartItems.length === 0 ||
                                addresses.length === 0
                            }
                            className="aurel-checkout-place-order"
                            whileHover={shouldReduceMotion ? {} : { y: -3 }}
                            whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                        >
                            {placingOrder
                                ? 'PLACING YOUR ORDER...'
                                : 'CONFIRM ORDER ↗'}
                        </motion.button>

                        <p className="aurel-checkout-secure-note">
                            A considered purchase. Delivered with care.
                        </p>
                    </motion.section>

                </div>
            </main>
        </motion.div>
    );
}

export default Checkout;
