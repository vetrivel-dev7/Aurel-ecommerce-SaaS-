import { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { getMyStores, getStoreBySlug } from "../service/storeService";
import { getMyCart } from "../service/cartService";
import { getMyWishlist } from "../service/wishlistService";

function Navbar({ introComplete = true }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showDashboard, setShowDashboard] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);

    const navigate = useNavigate();
    const location = useLocation();
    const { storeSlug } = useParams();

    const role = localStorage.getItem("role");
    const isCustomer = role === "user";
    const isStoreOwner = role === "store_owner";
    const isAdmin = role === "admin";
    const isSuperAdmin = role === "super_admin";

    const isDashboardUser = isStoreOwner || isAdmin || isSuperAdmin;

    const storeBase = storeSlug ? `/store/${storeSlug}` : "";

    useEffect(() => {
        let isMounted = true;

        const checkStoreOwnership = async () => {
            const currentRole = localStorage.getItem("role");

            if (currentRole !== "store_owner" || !storeSlug) {
                setShowDashboard(false);
                return;
            }

            try {
                const data = await getMyStores();
                const stores = data.stores || [];

                if (isMounted) {
                    setShowDashboard(
                        stores.some((store) => store.slug === storeSlug)
                    );
                }
            } catch (error) {
                if (isMounted) {
                    setShowDashboard(false);
                }
            }
        };

        checkStoreOwnership();

        return () => {
            isMounted = false;
        };
    }, [storeSlug]);

    useEffect(() => {
        let isMounted = true;
        let storeId = null;
        let fetching = false;

        setCartCount(0);
        setWishlistCount(0);

        if (!isCustomer) return;

        const fetchCounts = async () => {
            if (fetching) return;

            fetching = true;

            try {
                if (!storeId) {
                    const store = await getStoreBySlug(
                        storeSlug || "aurel"
                    );

                    storeId = store.id;
                }

                const [cartData, wishlistData] = await Promise.all([
                    getMyCart(storeId),
                    getMyWishlist(storeId)
                ]);

                if (!isMounted) return;

                const totalCartItems = (cartData.cartItems || []).reduce(
                    (total, item) => total + (Number(item.quantity) || 0),
                    0
                );

                setCartCount(totalCartItems);
                setWishlistCount((wishlistData.wishlistItems || []).length);

            } catch (error) {
                console.error("Navbar count error:", error);
            } finally {
                fetching = false;
            }
        };

        fetchCounts();

        const interval = window.setInterval(fetchCounts, 5000);

        window.addEventListener("focus", fetchCounts);
        window.addEventListener("shopping-counts-updated", fetchCounts);

        return () => {
            isMounted = false;

            window.clearInterval(interval);

            window.removeEventListener("focus", fetchCounts);
            window.removeEventListener(
                "shopping-counts-updated",
                fetchCounts
            );
        };
    }, [storeSlug, isCustomer, location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");

        setCartCount(0);
        setWishlistCount(0);

        navigate("/login");
    };

    const closeMenu = () => setIsMenuOpen(false);

    const navLinks = [
        {
            label: "New Arrivals",
            to: storeSlug ? `${storeBase}/new-arrivals` : "/new-arrivals",
        },
        {
            label: "Categories",
            to: storeSlug ? `${storeBase}/categories` : "/categories",
        },
        {
            label: "Collection",
            to: storeSlug ? `${storeBase}/collections` : "/collections",
        },
        { label: "About", to: "/about" },
        { label: "Contact", to: "/contact" },
    ];

    return (
        <motion.header
            className="aurel-header"
            style={{
                backdropFilter: "blur(24px) saturate(180%)",
                WebkitBackdropFilter: "blur(24px) saturate(180%)",
            }}
            initial={{ opacity: 0, y: -18 }}
            animate={{
                opacity: introComplete ? 1 : 0,
                y: introComplete ? 0 : -18,
            }}
            transition={{
                duration: 2.8,
                ease: [0.22, 1, 0.36, 1],
            }}
        >
            <Link
                to={storeSlug ? storeBase : "/home"}
                className="aurel-wordmark"
                onClick={closeMenu}
            >
                AUREL<span>.</span>
            </Link>

            <div
                className={`aurel-header-content ${isMenuOpen ? "is-open" : ""}`}
            >
                {!isDashboardUser && (
                    <nav className="aurel-nav">
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                to={link.to}
                                onClick={closeMenu}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                )}

                {isCustomer && (
                    <Link
                        to={storeSlug ? `${storeBase}/orders` : "/my-orders"}
                        className="aurel-mobile-orders-link"
                        onClick={closeMenu}
                    >
                        My Orders
                    </Link>
                )}

                <div className="aurel-nav-actions">

                    {isStoreOwner && showDashboard && (
                        <Link
                            to="/owner/dashboard"
                            className="aurel-dashboard-link"
                            onClick={closeMenu}
                        >
                            Dashboard ↗
                        </Link>
                    )}

                    {isAdmin && (
                        <Link
                            to="/admin/dashboard"
                            className="aurel-dashboard-link"
                            onClick={closeMenu}
                        >
                            Dashboard ↗
                        </Link>
                    )}

                    {isSuperAdmin && (
                        <Link
                            to="/super-admin/dashboard"
                            className="aurel-dashboard-link"
                            onClick={closeMenu}
                        >
                            Dashboard ↗
                        </Link>
                    )}

                    {isCustomer && (
                        <>
                            <Link
                                to={storeSlug ? `${storeBase}/orders` : "/my-orders"}
                                className="aurel-my-orders-link"
                                onClick={closeMenu}
                            >


                                <span>My Orders</span>
                            </Link>

                            <Link
                                to={storeSlug ? `${storeBase}/cart` : "/store/aurel/cart"}
                                className="aurel-nav-icon aurel-cart-icon"
                                aria-label={`Cart, ${cartCount} items`}
                                title="Cart"
                                onClick={closeMenu}
                            >
                                <svg viewBox="0 0 24 24">
                                    <path d="M3 3h2l2.5 12h10.8l2-8H6" />
                                    <circle cx="9" cy="19" r="1" />
                                    <circle cx="18" cy="19" r="1" />
                                </svg>

                                {cartCount > 0 && (
                                    <span className="aurel-count-badge aurel-cart-badge">
                                        {cartCount > 99 ? "99+" : cartCount}
                                    </span>
                                )}
                            </Link>

                            <Link
                                to={storeSlug ? `${storeBase}/wishlist` : "/store/aurel/wishlist"}
                                className="aurel-wishlist-icon"
                                aria-label={`Wishlist, ${wishlistCount} products`}
                                title="Wishlist"
                                onClick={closeMenu}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    width="21"
                                    height="21"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                                </svg>

                                {wishlistCount > 0 && (
                                    <span className="aurel-count-badge aurel-wishlist-badge">
                                        {wishlistCount > 99 ? "99+" : wishlistCount}
                                    </span>
                                )}
                            </Link>
                        </>
                    )}

                    <Link
                        to="/profile"
                        className="aurel-nav-icon"
                        aria-label="Account"
                        title="Account"
                        onClick={closeMenu}
                    >
                        <svg viewBox="0 0 24 24">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                        </svg>
                    </Link>

                    <button
                        type="button"
                        className="aurel-logout"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            <button
                type="button"
                className={`aurel-menu-toggle ${isMenuOpen ? "is-open" : ""}`}
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
            >
                <span></span>
                <span></span>
                <span></span>
            </button>
        </motion.header>
    );
}

export default Navbar;