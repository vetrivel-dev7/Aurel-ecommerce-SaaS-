
import { useEffect, useState } from 'react';
import { getSuperAdminDashboard, updateStoreStatus, } from '../../service/superAdminService';
import './SuperAdminDashboard.css';

function SuperAdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getSuperAdminDashboard();

            setDashboard(data.dashboard);
            setStores(data.stores || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load Super Admin dashboard'
            );
        } finally {
            setLoading(false);
        }
    };

    // ACTIVATE / DEACTIVATE STORE
    const handleStoreStatusToggle = async (store) => {
        try {
            const newStatus = !Boolean(store.is_active);

            await updateStoreStatus(store.id, newStatus);

            await fetchDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to update store status'
            );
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
        }).format(amount || 0);
    };

    if (loading) {
        return <div>Loading Super Admin Dashboard...</div>;
    }

    if (error) {
        return (
            <div>
                <p>{error}</p>
                <button onClick={fetchDashboard}>Try Again</button>
            </div>
        );
    }

    const stats = [
        { title: 'Total Stores', value: dashboard.total_stores },
        { title: 'Total Users', value: dashboard.total_users },
        { title: 'Customers', value: dashboard.total_customers },
        { title: 'Store Owners', value: dashboard.total_store_owners },
        { title: 'Total Products', value: dashboard.total_products },
        { title: 'Total Orders', value: dashboard.total_orders },
        { title: 'Total Sales', value: formatCurrency(dashboard.total_sales) },
        { title: 'Super Admins', value: dashboard.total_super_admins },
    ];

    return (
        <div className="super-admin-dashboard">

            <header>
                <div>
                    <h1>Super Admin Dashboard</h1>
                    <p>Platform overview and store management</p>
                </div>

                <button onClick={fetchDashboard}>
                    Refresh
                </button>
            </header>

            <section className="super-admin-stats">
                {stats.map((stat) => (
                    <div className="super-admin-stat-card" key={stat.title}>
                        <p>{stat.title}</p>
                        <h2>{stat.value ?? 0}</h2>
                    </div>
                ))}
            </section>

            <section className="super-admin-stores">
                <h2>All Stores</h2>

                <div className="super-admin-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Store Name</th>
                                <th>Owner</th>
                                <th>Email</th>
                                <th>Store Slug</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {stores.map((store) => (
                                <tr key={store.id}>
                                    <td>{store.store_name}</td>
                                    <td>{store.owner_name || 'N/A'}</td>
                                    <td>{store.owner_email || 'N/A'}</td>
                                    <td>{store.slug}</td>
                                    <td>
                                        {store.is_active ? 'Active' : 'Inactive'}
                                    </td>
                                    <td>
                                        {store.id === 1 ? (
                                            'Protected'
                                        ) : (
                                            <button
                                                onClick={() => handleStoreStatusToggle(store)}
                                            >
                                                {store.is_active ? 'Deactivate' : 'Activate'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {stores.length === 0 && (
                                <tr>
                                    <td colSpan="6">No stores found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <p>
                Sales represent non-cancelled COD order value.
                The platform does not collect these payments.
            </p>

        </div>
    );
}

export default SuperAdminDashboard;
