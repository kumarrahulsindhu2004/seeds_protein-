import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import AdminLayout from './components/admin/AdminLayout';
import RequireAdmin from './components/admin/RequireAdmin';
import MainLayout from './components/layout/MainLayout';
import UserLayout from './components/user/UserLayout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import About from './pages/About';
import Account from './pages/Account';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Login from './pages/Login';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminProducts from './pages/admin/AdminProducts';

function RedirectToUserOrder() {
  const { id } = useParams();
  return <Navigate to={`/user/orders/${id}`} replace />;
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<Products />} />
            <Route path="products/:id" element={<ProductDetails />} />
            <Route path="shop" element={<Navigate to="/products" replace />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="account" element={<Navigate to="/user/profile" replace />} />
            <Route path="cart" element={<Navigate to="/user/cart" replace />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="orders" element={<Navigate to="/user/orders" replace />} />
            <Route path="orders/:id" element={<RedirectToUserOrder />} />
            <Route path="user/cart" element={<Cart />} />
            <Route path="user/orders" element={<Orders />} />
            <Route path="user/orders/:id" element={<OrderConfirmation />} />

            <Route path="user" element={<UserLayout />}>
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="profile" element={<Account />} />
            </Route>
          </Route>

          <Route
            path="admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
            <Route path="customers" element={<AdminCustomers />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
