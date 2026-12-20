import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getMyStores } from './service/storeService';
import Cart from './pages/Cart';
import Home from './pages/Home';
import Wishlist from './pages/Wishlist';
import Addresses from './pages/Addresses';
import Register from './pages/Register';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import AdminOrders from './pages/admin/AdminOrders';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import ProductDetails from './pages/ProductDetails';
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from './pages/Login';
import Profile from './pages/Profile';
import Collections from './pages/Collections';
import NewArrivals from './pages/NewArrivals';
import Categories from './pages/Categories';
import StoreOwnerDashboard from './pages/owner/StoreOwnerDashboard';
import StoreSettings from './pages/owner/StoreSettings';
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';


function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}
function PublicRoute({ children }) {
  const token = localStorage.getItem('token');

  return token ? <Navigate to="/profile" replace /> : children;
}


function AdminRoute({ children }) {
  const token = localStorage.getItem('token');

  const [hasStore, setHasStore] = useState(null);

  useEffect(() => {
    let active = true;

    if (!token) {
      setHasStore(false);
      return;
    }

    getMyStores()
      .then((data) => {


        if (active) {
          setHasStore(
            Array.isArray(data.stores) &&
            data.stores.length > 0
          );
        }
      })
      .catch((error) => {


        if (active) {
          setHasStore(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (hasStore === null) {
    return <div>Checking store access...</div>;
  }

  if (!hasStore) {
    return <Navigate to="/home" replace />;
  }

  return children;
}


// SUPER ADMIN ROUTE PROTECTION
function SuperAdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'super_admin') {
    return <Navigate to="/home" replace />;
  }

  return children;
}


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />

        <Route
          path="/store/:storeSlug"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/store/:storeSlug/new-arrivals"
          element={
            <ProtectedRoute>
              <NewArrivals />
            </ProtectedRoute>
          }
        />

        <Route
          path="/store/:storeSlug/categories"
          element={
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          }
        />

        <Route
          path="/store/:storeSlug/collections"
          element={
            <ProtectedRoute>
              <Collections />
            </ProtectedRoute>
          }
        />


        {/* TENANT CART */}
        <Route
          path="/store/:storeSlug/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        {/* TENANT ORDER HISTORY */}
        <Route
          path="/store/:storeSlug/orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        {/* TENANT ORDER DETAILS */}
        <Route
          path="/store/:storeSlug/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />

        {/* TENANT WISHLIST */}
        <Route
          path="/store/:storeSlug/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        {/* TENANT CHECKOUT */}
        <Route
          path="/store/:storeSlug/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />


        <Route
          path="/store/:storeSlug/products/:id"
          element={
            <ProtectedRoute>
              <ProductDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <About />
            </ProtectedRoute>
          }
        />

        <Route
          path="/collections"
          element={
            <ProtectedRoute>
              <Collections />
            </ProtectedRoute>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          }
        />

        <Route
          path="/new-arrivals"
          element={
            <ProtectedRoute>
              <NewArrivals />
            </ProtectedRoute>
          }
        />

        <Route
          path="/contact"
          element={
            <ProtectedRoute>
              <Contact />
            </ProtectedRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        <Route
          path="/addresses"
          element={
            <ProtectedRoute>
              <Addresses />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-success/:id"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <AdminRoute>
              <AdminOrders />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/owner/settings"
          element={
            <AdminRoute>
              <StoreSettings />
            </AdminRoute>
          }
        />

        <Route
          path="/owner/dashboard"
          element={
            <AdminRoute>
              <StoreOwnerDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/super-admin/dashboard"
          element={
            <SuperAdminRoute>
              <SuperAdminDashboard />
            </SuperAdminRoute>
          }
        />

        <Route
          path="/admin/products"
          element={
            <AdminRoute>
              <AdminProducts />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/categories"
          element={
            <AdminRoute>
              <AdminCategories />
            </AdminRoute>
          }
        />

        <Route
          path="/products/:id"
          element={
            <ProtectedRoute>
              <ProductDetails />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;