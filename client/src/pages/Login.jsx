
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../service/authService';
import { getMyStores } from '../service/storeService';
import { motion, useReducedMotion } from 'framer-motion';
import './Login.css';

function Login() {

    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();
    const location = useLocation();

    const registrationMessage = location.state?.successMessage;

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const data = await loginUser(formData);

            if (!data.token) {
                throw new Error('Login token was not received');
            }

            const userRole = data.user.role;

            localStorage.setItem('token', data.token);
            localStorage.setItem('role', userRole);

            sessionStorage.setItem('welcomePopupPending', 'true');

            if (userRole === 'super_admin') {
                navigate('/super-admin/dashboard');
                return;
            }

            if (userRole === 'user') {
                navigate('/home');
                return;
            }

            if (userRole === 'store_owner') {
                const storeData = await getMyStores();
                const stores = storeData.stores || [];

                if (stores.length > 0) {
                    navigate(`/store/${stores[0].slug}`);
                } else {
                    navigate('/home');
                }
                return;
            }

            navigate('/home');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                error.message ||
                'Login failed'
            );
        } finally {
            setLoading(false);
        }
    };


    return (
        <motion.div
            className="aurel-login-page"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.5,
                ease: "easeOut"
            }}>

            <motion.div
                className="aurel-login-visual"
                initial={shouldReduceMotion ? false : { opacity: 0, x: -25 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                    duration: shouldReduceMotion ? 0 : 0.8,
                    ease: "easeOut"
                }}>

                <div className="aurel-login-visual-content">
                    <span>The AUREL Experience</span>
                    <h2>Elegance in every detail.</h2>
                    <p>
                        Discover a considered collection of timeless
                        essentials, crafted for modern living.
                    </p>
                </div>
            </motion.div>

            <div className="aurel-login-content">

                <Link to="/home" className="aurel-login-home">
                    BACK TO HOME ↗
                </Link>

                <motion.form
                    className="aurel-login-form"
                    onSubmit={handleSubmit}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.7,
                        delay: shouldReduceMotion ? 0 : 0.2,
                        ease: "easeOut"
                    }}>

                    <div className="aurel-login-wordmark">
                        AUREL<span>.</span>
                    </div>

                    <h1 className="aurel-login-heading">
                        Welcome Back
                    </h1>

                    <p className="aurel-login-subtitle">
                        Sign in to your AUREL account
                    </p>

                    {registrationMessage && (
                        <div className="aurel-login-success">
                            {registrationMessage}
                        </div>
                    )}

                    <div className="aurel-login-field">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="aurel-login-field">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="aurel-login-button"
                        disabled={loading}
                    >
                        {loading ? 'Please wait...' : 'Sign In'}
                    </button>

                    {message && (
                        <p className="aurel-login-error">
                            {message}
                        </p>
                    )}

                    <p className="aurel-login-register">
                        Don't have an account?
                        <Link to="/register">Create Account</Link>
                    </p>
                </motion.form>
            </div>
        </motion.div>
    );
}

export default Login;
