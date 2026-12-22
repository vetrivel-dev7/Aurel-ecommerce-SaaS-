
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../pages/Navbar";
import { motion, useReducedMotion } from "framer-motion";
import {
    getMyCart,
    updateCartQuantity,
    removeCartProduct,
    clearMyCart,
} from "../service/cartService";

import { getStoreBySlug } from "../service/storeService";

function Cart() {
    const shouldReduceMotion = useReducedMotion();
    const { storeSlug } = useParams();

    const [storeId, setStoreId] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchStore = async () => {
        try {
            const slug = storeSlug || "aurel";
            const store = await getStoreBySlug(slug);

            setStoreId(store.id);
        } catch (error) {
            console.error("Store fetch error:", error);
            setError("Unable to load store.");
            setLoading(false);
        }
    };

    const fetchCart = async () => {
        try {
            const data = await getMyCart(storeId);

            setCartItems(data.cartItems || []);
            setTotalPrice(Number(data.totalPrice) || 0);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load cart");
        } finally {
            setLoading(false);
        }
    };

    // Fetch current store details
    useEffect(() => {
        setLoading(true);
        setStoreId(null);
        fetchStore();
    }, [storeSlug]);

    // Fetch only current store cart
    useEffect(() => {
        if (storeId) {
            fetchCart();
        }
    }, [storeId]);

    const handleQuantityChange = async (
        productId,
        currentStoreId,
        quantity,
        variantId = null
    ) => {
        try {
            setMessage("");

            await updateCartQuantity(
                productId,
                currentStoreId,
                quantity,
                variantId
            );

            await fetchCart();

            setMessage("Your cart has been updated.");
        } catch (err) {
            setMessage(
                err.response?.data?.message || "Unable to update quantity"
            );
        }
    };

    const handleRemove = async (
        productId,
        currentStoreId,
        variantId = null
    ) => {
        try {
            setMessage("");

            await removeCartProduct(
                productId,
                currentStoreId,
                variantId
            );

            await fetchCart();

            setMessage("Item removed from your bag.");
        } catch (err) {
            setMessage(
                err.response?.data?.message || "Unable to remove product"
            );
        }
    };

    const handleClearCart = async () => {
        try {
            setMessage("");

            await clearMyCart(storeId);

            setCartItems([]);
            setTotalPrice(0);

            setMessage("Your shopping bag has been cleared.");
        } catch (err) {
            setMessage(
                err.response?.data?.message || "Unable to clear cart"
            );
        }
    };

    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString("en-IN")}`;

    if (loading) {
        return (
            <div className="aurel-cart-page">
                <Navbar />

                <div className="aurel-cart-loading">
                    <span className="aurel-cart-loader" />
                    <p>PREPARING YOUR SHOPPING BAG</p>
                </div>
            </div>
        );
    }

    return (
        <div className="aurel-cart-page">
            <Navbar />

            <motion.main
                className="aurel-cart-main"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.9,
                    ease: [0.22, 1, 0.36, 1]
                }}
            >

                <motion.section
                    className="aurel-cart-heading"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.15 }}
                >
                    <p>YOUR AUREL SELECTION</p>
                    <h1>Shopping Bag</h1>

                    <span>
                        {cartItems.length}{" "}
                        {cartItems.length === 1 ? "ITEM" : "ITEMS"}
                    </span>
                </motion.section>

                {message && (
                    <p className="aurel-cart-message" role="status">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="aurel-cart-error" role="alert">
                        {error}
                    </p>
                )}

                {cartItems.length === 0 ? (
                    <motion.section
                        className="aurel-cart-empty"
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    >

                        <div className="aurel-empty-bag-icon">
                            <svg viewBox="0 0 64 64" fill="none">
                                <path
                                    d="M13 22h38l4 34H9l4-34Z"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                />

                                <path
                                    d="M23 24v-7a9 9 0 0 1 18 0v7"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                />
                            </svg>
                        </div>

                        <p className="aurel-empty-eyebrow">
                            A LITTLE SPACE FOR SOMETHING BEAUTIFUL
                        </p>

                        <h2>Your bag is waiting.</h2>

                        <p className="aurel-empty-description">
                            Discover considered pieces designed to become
                            part of your everyday.
                        </p>

                        <Link
                            to={storeSlug ? `/store/${storeSlug}` : "/home#products"}
                            className="aurel-empty-button"
                        >
                            EXPLORE THE COLLECTION <span>↗</span>
                        </Link>

                    </motion.section>
                ) : (

                    <motion.section
                        className="aurel-cart-layout"
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.2 }}
                    >

                        <div className="aurel-cart-products">

                            <div className="aurel-cart-list-heading">
                                <span>YOUR ITEMS</span>

                                <button onClick={handleClearCart}>
                                    CLEAR BAG
                                </button>
                            </div>

                            {cartItems.map((item) => {
                                const stock = Math.max(
                                    1,
                                    Math.min(
                                        Number(item.stock) || Number(item.quantity) || 1,
                                        10
                                    )
                                );

                                const variantId = item.variant_id ?? null;

                                const itemKey = `${item.store_id}-${item.product_id}-${variantId ?? "default"}`;

                                const productUrl = `/store/${storeSlug || "aurel"}/products/${item.slug || item.product_slug || item.product_id}`;

                                return (
                                    <motion.article
                                        className="aurel-cart-item"
                                        key={itemKey}
                                        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.6, ease: "easeOut" }}
                                    >

                                        <Link
                                            to={productUrl}
                                            className="aurel-cart-item-image"
                                        >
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
                                                <span>AUREL</span>
                                            )}
                                        </Link>

                                        <div className="aurel-cart-item-details">

                                            <div>
                                                <p className="aurel-cart-item-label">
                                                    AUREL COLLECTION
                                                </p>

                                                <h2>{item.name}</h2>

                                                <p className="aurel-cart-item-price">
                                                    {formatPrice(item.price)}
                                                </p>

                                                {variantId !== null && (
                                                    <div className="aurel-cart-item-variant">
                                                        {item.size && (
                                                            <p>
                                                                Size: {item.size}
                                                            </p>
                                                        )}

                                                        {item.colour && (
                                                            <p>
                                                                Colour: {item.colour}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="aurel-cart-item-controls">

                                                <div className="aurel-cart-quantity">

                                                    <label
                                                        htmlFor={`quantity-${itemKey}`}
                                                    >
                                                        QTY
                                                    </label>

                                                    <select
                                                        id={`quantity-${itemKey}`}
                                                        value={item.quantity}
                                                        onChange={(e) =>
                                                            handleQuantityChange(
                                                                item.product_id,
                                                                item.store_id,
                                                                Number(e.target.value),
                                                                variantId
                                                            )
                                                        }
                                                    >
                                                        {Array.from(
                                                            { length: stock },
                                                            (_, i) => i + 1
                                                        ).map((qty) => (
                                                            <option
                                                                key={qty}
                                                                value={qty}
                                                            >
                                                                {qty}
                                                            </option>
                                                        ))}
                                                    </select>

                                                </div>

                                                <button
                                                    className="aurel-cart-remove"
                                                    onClick={() =>
                                                        handleRemove(
                                                            item.product_id,
                                                            item.store_id,
                                                            variantId
                                                        )
                                                    }
                                                >
                                                    REMOVE
                                                </button>

                                            </div>

                                        </div>

                                        <div className="aurel-cart-item-total">
                                            {formatPrice(
                                                Number(item.price) *
                                                Number(item.quantity)
                                            )}
                                        </div>

                                    </motion.article>
                                );
                            })}

                            <Link
                                to="/home#products"
                                className="aurel-cart-continue"
                            >
                                ← CONTINUE SHOPPING
                            </Link>

                        </div>

                        <motion.aside
                            className="aurel-cart-summary"
                            initial={shouldReduceMotion ? false : { opacity: 0, x: 25 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                        >
                            <p className="aurel-summary-eyebrow">
                                THE DETAILS
                            </p>

                            <h2>Order Summary</h2>

                            <div className="aurel-summary-line">
                                <span>Subtotal</span>
                                <span>{formatPrice(totalPrice)}</span>
                            </div>

                            <div className="aurel-summary-line">
                                <span>Shipping</span>

                                <span className="aurel-summary-muted">
                                    Calculated at checkout
                                </span>
                            </div>

                            <div className="aurel-summary-total">
                                <span>Total</span>
                                <strong>{formatPrice(totalPrice)}</strong>
                            </div>

                            <p className="aurel-summary-note">
                                Shipping charges, if applicable, will be
                                shown at checkout.
                            </p>

                            <Link
                                to={`/store/${storeSlug || "aurel"}/checkout`}
                                className="aurel-checkout-button"
                            >
                                PROCEED TO CHECKOUT <span>↗</span>
                            </Link>

                            <div className="aurel-summary-footer">
                                <span>CONSIDERED DESIGN.</span>
                                <span>TIMELESS STYLE.</span>
                            </div>

                        </motion.aside>

                    </motion.section>
                )}

            </motion.main>
        </div>
    );
}

export default Cart;
