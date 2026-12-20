
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
    getAllCategories,
    addCategory,
    updateCategory,
    deleteCategory,
} from '../../service/categoryService';

import './AdminCategories.css';

function AdminCategories() {
    const shouldReduceMotion = useReducedMotion();
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchCategories = async () => {
        try {
            const data = await getAllCategories();
            setCategories(data.categories || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to load categories'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const filteredCategories = useMemo(() => {
        return categories.filter((category) =>
            category.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [categories, searchTerm]);

    const resetForm = () => {
        setName('');
        setDescription('');
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const categoryData = { name, description };

        try {
            if (editingId) {
                await updateCategory(editingId, categoryData);
                setMessage('Category updated successfully');
            } else {
                await addCategory(categoryData);
                setMessage('Category added successfully');
            }

            resetForm();
            await fetchCategories();
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to save category'
            );
        }
    };

    const handleEdit = (category) => {
        setEditingId(category.id);
        setName(category.name);
        setDescription(category.description || '');
        setMessage('');

        document.getElementById('category-form')?.scrollIntoView({
            behavior: 'smooth',
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this category?')) {
            return;
        }

        try {
            await deleteCategory(id);
            setMessage('Category deleted successfully');
            await fetchCategories();
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to delete category'
            );
        }
    };


    if (loading) {
        return (
            <motion.div
                className="aurel-categories-loading"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
            >
                <div className="aurel-categories-spinner"></div>
                <p>Loading categories...</p>
            </motion.div>
        );
    }

    return (
        <motion.div
            className="aurel-categories-page"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.7,
                ease: [0.22, 1, 0.36, 1]
            }}
        >
            <div className="aurel-categories-container">

                <div className="aurel-categories-breadcrumb">
                    <Link to="/admin/dashboard">Dashboard</Link>
                    <span>/</span>
                    <span>Categories</span>
                </div>

                <header className="aurel-categories-header">
                    <div>
                        <p className="aurel-categories-eyebrow">STORE MANAGEMENT</p>
                        <h1>Categories</h1>
                        <p className="aurel-categories-subtitle">
                            Organise your products into meaningful collections.
                        </p>
                    </div>

                    <motion.button
                        className="aurel-categories-add-button"
                        onClick={() => {
                            resetForm();
                            document.getElementById('category-form')?.scrollIntoView({
                                behavior: 'smooth',
                            });
                        }}
                        whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
                        whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
                    >
                        <span>+</span> Add Category
                    </motion.button>
                </header>

                {message && (
                    <motion.div
                        className="aurel-categories-message"
                        initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
                    >
                        <span>{message}</span>
                        <button onClick={() => setMessage('')}>×</button>
                    </motion.div>
                )}

                <motion.section
                    className="aurel-categories-stats"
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
                    <motion.div
                        className="aurel-categories-stat"
                        variants={{
                            hidden: { opacity: 0, y: 20 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.55 }}
                        whileHover={shouldReduceMotion ? {} : { y: -6 }}
                    >
                        <div className="aurel-categories-stat-top">
                            <span>Total Categories</span>
                            <span className="aurel-categories-stat-icon">▦</span>
                        </div>
                        <h2>{categories.length}</h2>
                        <p>Active catalogue categories</p>
                    </motion.div>

                    <motion.div
                        className="aurel-categories-stat"
                        variants={{
                            hidden: { opacity: 0, y: 20 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.55 }}
                        whileHover={shouldReduceMotion ? {} : { y: -6 }}
                    >
                        <div className="aurel-categories-stat-top">
                            <span>Catalogue Structure</span>
                            <span className="aurel-categories-stat-icon">◇</span>
                        </div>
                        <h2>{categories.length > 0 ? 'Organised' : 'Empty'}</h2>
                        <p>Manage your product groups</p>
                    </motion.div>
                </motion.section>

                <motion.section
                    className="aurel-category-form-section"
                    id="category-form"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.65,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                >
                    <div className="aurel-category-section-heading">
                        <div>
                            <p className="aurel-categories-eyebrow">
                                CATEGORY INFORMATION
                            </p>
                            <h2>{editingId ? 'Edit Category' : 'Create New Category'}</h2>
                        </div>

                        {editingId && (
                            <motion.button
                                type="button"
                                className="aurel-category-cancel"
                                onClick={resetForm}
                                whileHover={shouldReduceMotion ? {} : { scale: 1.03 }}
                                whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
                            >
                                Cancel editing
                            </motion.button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="aurel-category-form-grid">
                            <div className="aurel-category-field">
                                <label>Category Name *</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Outerwear"
                                    required
                                />
                            </div>

                            <div className="aurel-category-field">
                                <label>Category Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe this category..."
                                    rows="3"
                                />
                            </div>
                        </div>

                        <div className="aurel-category-form-actions">
                            <motion.button
                                type="submit"
                                className="aurel-category-submit"
                                whileHover={shouldReduceMotion ? {} : { scale: 1.03 }}
                                whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
                            >
                                {editingId ? 'Save Changes' : 'Create Category'}
                            </motion.button>

                            {editingId && (
                                <motion.button
                                    type="button"
                                    onClick={resetForm}
                                    className="aurel-category-secondary"
                                    whileHover={shouldReduceMotion ? {} : { scale: 1.03 }}
                                    whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
                                >
                                    Discard Changes
                                </motion.button>
                            )}
                        </div>
                    </form>
                </motion.section>

                <motion.section
                    className="aurel-categories-list-section"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.65,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                >
                    <div className="aurel-category-list-heading">
                        <div>
                            <p className="aurel-categories-eyebrow">YOUR CATALOGUE</p>
                            <h2>All Categories <span>({filteredCategories.length})</span></h2>
                        </div>
                    </div>

                    <div className="aurel-categories-toolbar">
                        <div className="aurel-categories-search">
                            <span>⌕</span>
                            <input
                                type="text"
                                placeholder="Search categories..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="aurel-categories-table-wrapper">
                        <table className="aurel-categories-table">
                            <thead>
                                <tr>
                                    <th>IDENTIFIER</th>
                                    <th>CATEGORY NAME</th>
                                    <th>DESCRIPTION</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="aurel-categories-empty">
                                            No categories found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCategories.map((category, index) => (
                                        <motion.tr
                                            key={category.id}
                                            initial={
                                                shouldReduceMotion
                                                    ? false
                                                    : { opacity: 0, y: 12 }
                                            }
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true, amount: 0.1 }}
                                            transition={{
                                                duration: shouldReduceMotion ? 0 : 0.4,
                                                delay: shouldReduceMotion
                                                    ? 0
                                                    : Math.min(index * 0.04, 0.25)
                                            }}
                                        >
                                            <td className="aurel-category-id">
                                                CAT-{String(category.id).padStart(3, '0')}
                                            </td>

                                            <td>
                                                <div className="aurel-category-name">
                                                    <div className="aurel-category-icon">
                                                        {category.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <strong>{category.name}</strong>
                                                </div>
                                            </td>

                                            <td className="aurel-category-description">
                                                {category.description || 'No description added'}
                                            </td>

                                            <td>
                                                <div className="aurel-category-actions">
                                                    <motion.button
                                                        onClick={() => handleEdit(category)}
                                                        className="aurel-category-edit"
                                                        whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
                                                        whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                                                    >
                                                        Edit
                                                    </motion.button>

                                                    <motion.button
                                                        onClick={() => handleDelete(category.id)}
                                                        className="aurel-category-delete"
                                                        whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
                                                        whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                                                    >
                                                        Delete
                                                    </motion.button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.section>

                <footer className="aurel-categories-footer">
                    AUREL STORE MANAGEMENT <span>·</span> CATEGORY MANAGEMENT
                </footer>
            </div>
        </motion.div>
    );

}

export default AdminCategories;
