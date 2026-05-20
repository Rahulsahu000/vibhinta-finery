import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { CartProvider }     from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider }    from './context/ToastContext';
import { AuthProvider }     from './context/AuthContext';
import { AdminProvider }    from './context/AdminContext';
import AuthCartBridge       from './components/auth/AuthCartBridge';
import ProtectedRoute       from './components/auth/ProtectedRoute';
import AdminRoute           from './components/admin/AdminRoute';
import MainLayout           from './components/layout/MainLayout';
import AdminLayout          from './components/admin/AdminLayout';
import HomePage             from './pages/HomePage';
import ShopPage             from './pages/ShopPage';
import ProductPage          from './pages/ProductPage';
import BagPage              from './pages/BagPage';
import AboutPage            from './pages/AboutPage';
import WishlistPage         from './pages/WishlistPage';
import OrderConfirmPage     from './pages/OrderConfirmPage';
import NotFoundPage         from './pages/NotFoundPage';
import AuthPage             from './pages/AuthPage';
import AuthCallbackPage     from './pages/AuthCallbackPage';
import AccountPage          from './pages/AccountPage';
import AdminDashboard       from './pages/admin/AdminDashboard';
import AdminOrders          from './pages/admin/AdminOrders';
import AdminProducts        from './pages/admin/AdminProducts';
import AdminCustomers       from './pages/admin/AdminCustomers';
import AdminPromoCodes      from './pages/admin/AdminPromoCodes';
import AdminNewsletter      from './pages/admin/AdminNewsletter';
import AdminLoginPage       from './pages/admin/AdminLoginPage';
import './App.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminProvider>
          <ToastProvider>
            <CartProvider>
              <WishlistProvider>
                {/* Bridge: syncs auth user into cart without circular imports */}
                <AuthCartBridge />
                <ScrollToTop />
                <Routes>
                  {/* Auth pages — full screen, no Navbar/Footer */}
                  <Route path="/auth/:mode"    element={<AuthPage />} />
                  <Route path="/auth/callback" element={<AuthCallbackPage />} />

                  {/* Admin login — public (outside AdminRoute) */}
                  <Route path="/admin/login"   element={<AdminLoginPage />} />

                  {/* ── Admin panel — dark sidebar layout ── */}
                  <Route path="/admin" element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }>
                    <Route index               element={<AdminDashboard />} />
                    <Route path="orders"       element={<AdminOrders />} />
                    <Route path="products"     element={<AdminProducts />} />
                    <Route path="customers"    element={<AdminCustomers />} />
                    <Route path="promos"       element={<AdminPromoCodes />} />
                    <Route path="newsletter"   element={<AdminNewsletter />} />
                  </Route>

                  {/* Main app — wrapped in Navbar + Footer */}
                  <Route element={<MainLayout />}>
                    <Route path="/"               element={<HomePage />} />
                    <Route path="/shop"           element={<ShopPage />} />
                    <Route path="/product/:id"    element={<ProductPage />} />
                    <Route path="/bag"            element={<BagPage />} />
                    <Route path="/about"          element={<AboutPage />} />
                    <Route path="/wishlist"       element={<WishlistPage />} />
                    <Route path="/order/:orderId" element={<OrderConfirmPage />} />
                    <Route path="/account"        element={
                      <ProtectedRoute><AccountPage /></ProtectedRoute>
                    } />
                    <Route path="*"              element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </WishlistProvider>
            </CartProvider>
          </ToastProvider>
        </AdminProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
