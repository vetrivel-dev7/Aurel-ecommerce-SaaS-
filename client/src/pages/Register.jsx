
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { registerUser } from '../service/authService';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import './Register.css';

function Register() {
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();

    const [formData, setFormData] = useState({
        name: '',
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
            await registerUser(formData);

            navigate('/login', {
                state: {
                    successMessage: 'Registration successful! Please login.',
                },
            });

            setFormData({
                name: '',
                email: '',
                password: '',
            });

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Registration failed'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            className="aurel-register-page"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.5,
                ease: "easeOut"
            }}
        >

            <Link to="/home" className="aurel-register-home">
                BACK TO HOME ↗
            </Link>

            <motion.form
                onSubmit={handleSubmit}
                className="aurel-register-form"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                    delay: shouldReduceMotion ? 0 : 0.15,
                    ease: "easeOut"
                }}
            >
                <div className="aurel-register-wordmark">
                    AUREL<span>.</span>
                </div>

                <p className="aurel-register-eyebrow">
                    BEGIN YOUR JOURNEY
                </p>

                <h1 className="aurel-register-heading">
                    Create Account
                </h1>

                <p className="aurel-register-subtitle">
                    Discover the world of AUREL
                </p>

                <div className="aurel-register-field">
                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="aurel-register-field">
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

                <div className="aurel-register-field">
                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="Minimum 8 characters"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                    />
                </div>

                <button
                    type="submit"
                    className="aurel-register-button"
                    disabled={loading}
                >
                    {loading ? 'Please wait...' : 'Create Account'}
                </button>

                {message && (
                    <p className="aurel-register-error">
                        {message}
                    </p>
                )}

                <p className="aurel-register-login">
                    Already have an account?
                    <Link to="/login">Sign In</Link>
                </p>
            </motion.form>

            <p className="aurel-register-footer">
                A CONSIDERED APPROACH TO MODERN ELEGANCE
            </p>

        </motion.div>
    );
}

export default Register;
