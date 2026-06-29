// src/pages/Profile.jsx
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { getInitials } from '../utils/helpers';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ROLES, ROUTES } from '../utils/constants';

export default function Profile() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [orderCount, setOrderCount] = useState(0);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (hasRole(ROLES.CUSTOMER)) {
      setLoadingOrders(true);
      orderService
        .getMyOrders()
        .then((orders) => {
          setOrderCount(orders?.length || 0);
        })
        .catch((err) => {
          console.error('Failed to fetch order history count:', err.message);
        })
        .finally(() => {
          setLoadingOrders(false);
        });
    }
  }, [hasRole]);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const displayName = user?.email ? user.email.split('@')[0].toUpperCase() : 'USER';

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none pb-16">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="border-b border-butcher-black pb-6 mb-8">
          <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
            ◂ ACCOUNT DETAILS ▸
          </p>
          <h1 className="text-[32px] md:text-[48px] font-bold uppercase tracking-[0.02em] text-bone-white mt-2">
            My Profile
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {/* Main User Card */}
          <Card className="lg:col-span-2 bg-burgundy-stage border border-butcher-black p-6 sm:p-8 flex flex-col items-center text-center">
            
            {/* Avatar Circle */}
            <div className="w-24 h-24 rounded-full bg-impossible-red text-bone-white flex items-center justify-center text-2xl font-bold uppercase tracking-[0.02em] border-2 border-butcher-black select-none mb-6">
              {getInitials(user?.email || 'U E')}
            </div>

            <h2 className="text-xl font-bold text-bone-white uppercase tracking-[0.02em] mb-1">
              {displayName}
            </h2>

            {/* Role Badge */}
            <span className="bg-butcher-black text-impossible-red text-[10px] font-bold uppercase tracking-[0.06em] px-3 py-1 rounded-[15px] border border-butcher-black mb-6">
              {user?.role}
            </span>

            {/* User Info Fields */}
            <div className="w-full text-left space-y-4 border-t border-butcher-black pt-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.02em] text-blush-highlight/50 block">
                  Email Address
                </span>
                <span className="text-sm font-medium text-bone-white truncate block mt-0.5">
                  {user?.email}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.02em] text-blush-highlight/50 block">
                  Account Type
                </span>
                <span className="text-sm font-medium text-bone-white uppercase tracking-[0.02em] block mt-0.5">
                  {user?.role?.replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            {/* Dashboard redirect triggers */}
            <div className="w-full mt-8 pt-6 border-t border-butcher-black flex flex-col gap-3">
              {hasRole(ROLES.RESTAURANT_OWNER) && (
                <Link to={ROUTES.OWNER_DASHBOARD} className="w-full">
                  <Button variant="outline" size="md" fullWidth>
                    My Restaurants Dashboard
                  </Button>
                </Link>
              )}

              {hasRole(ROLES.DELIVERY_DRIVER) && (
                <Link to={ROUTES.DRIVER_DASHBOARD} className="w-full">
                  <Button variant="outline" size="md" fullWidth>
                    Driver Dashboard
                  </Button>
                </Link>
              )}

              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>

          </Card>

          {/* Quick Stats Sidebar */}
          <div className="lg:col-span-1">
            {hasRole(ROLES.CUSTOMER) ? (
              <Card className="bg-burgundy-stage border border-butcher-black p-6 flex flex-col justify-center items-center text-center h-full min-h-[220px]">
                <span className="text-4xl mb-4">📦</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.02em] text-blush-highlight/60">
                  Total Orders
                </span>
                <span className="text-5xl font-bold text-impossible-red leading-none mt-2">
                  {loadingOrders ? '...' : orderCount}
                </span>
                <p className="text-xs text-blush-highlight/40 uppercase tracking-[0.02em] mt-4 leading-relaxed">
                  Delivered or active food orders placed from your account.
                </p>
                <Link to={ROUTES.ORDERS} className="w-full mt-6">
                  <Button variant="secondary" size="sm" fullWidth className="border border-butcher-black">
                    View Orders
                  </Button>
                </Link>
              </Card>
            ) : (
              <Card className="bg-burgundy-stage border border-butcher-black p-6 flex flex-col justify-center items-center text-center h-full min-h-[220px] opacity-50">
                <span className="text-4xl mb-4">📊</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.02em] text-blush-highlight/60">
                  Stats Not Available
                </span>
                <p className="text-xs text-blush-highlight/40 uppercase tracking-[0.02em] mt-3 max-w-[160px] mx-auto">
                  Only Customer accounts track consumer stats.
                </p>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
