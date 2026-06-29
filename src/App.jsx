import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ROUTES, ROLES } from './utils/constants';

import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Restaurants from './pages/Restaurants';
import RestaurantDetail from './pages/RestaurantDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerMenu from './pages/owner/OwnerMenu';
import DriverDashboard from './pages/driver/DriverDashboard';

function NotFound() {
  return (
    <div className="min-h-screen bg-velvet-wine flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-[103px] font-bold text-impossible-red leading-[0.75] tracking-[0.03em] uppercase">
          404
        </h1>
        <p className="mt-6 text-xl text-blush-highlight uppercase tracking-[0.02em] font-medium">
          Page Not Found
        </p>
        <p className="mt-2 text-sm text-blush-highlight/60 tracking-[0.02em]">
          This page does not exist.
        </p>
        <a
          href={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 mt-8 px-6 py-3 bg-impossible-red text-bone-white rounded-[15px] text-sm font-medium uppercase tracking-[0.02em] hover:brightness-110 transition-all"
        >
          Go Home
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path={ROUTES.HOME} element={<Home />} />
                <Route path={ROUTES.LOGIN} element={<Login />} />
                <Route path={ROUTES.SIGNUP} element={<Signup />} />
                <Route path={ROUTES.RESTAURANTS} element={<Restaurants />} />
                <Route path={ROUTES.RESTAURANT_DETAIL} element={<RestaurantDetail />} />
                <Route
                  path={ROUTES.CART}
                  element={
                    <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.CHECKOUT}
                  element={
                    <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
                      <Checkout />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ORDERS}
                  element={
                    <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
                      <Orders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.PROFILE}
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.OWNER_DASHBOARD}
                  element={
                    <ProtectedRoute allowedRoles={[ROLES.RESTAURANT_OWNER]}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.OWNER_MENU}
                  element={
                    <ProtectedRoute allowedRoles={[ROLES.RESTAURANT_OWNER]}>
                      <OwnerMenu />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.DRIVER_DASHBOARD}
                  element={
                    <ProtectedRoute allowedRoles={[ROLES.DELIVERY_DRIVER]}>
                      <DriverDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'toast-custom',
              duration: 3000,
              style: {
                background: '#4f0423',
                color: '#ffffff',
                border: '1px solid #000000',
                borderRadius: '12px',
              },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
