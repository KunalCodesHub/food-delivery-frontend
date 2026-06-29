// src/pages/driver/DriverDashboard.jsx
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { driverService } from '../../services/driverService';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import toast from 'react-hot-toast';

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <span className="text-6xl mb-4">🚚</span>
      <p className="text-blush-highlight text-base uppercase tracking-[0.02em] font-medium">
        {message || 'No orders available'}
      </p>
    </div>
  );
}

export default function DriverDashboard() {
  const { user } = useAuth();
  const [driverProfile, setDriverProfile] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [vehicleType, setVehicleType] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState('');

  const fetchDriverData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profile, active, history] = await Promise.all([
        driverService.getProfile().catch(() => null),
        driverService.getActiveOrder().catch(() => null),
        driverService.getOrderHistory().catch(() => []),
      ]);
      setDriverProfile(profile);
      setActiveOrder(active);
      setOrderHistory(history || []);
    } catch (err) {
      setError(err.message || 'Failed to load driver data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDriverData();
  }, [fetchDriverData]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!vehicleType.trim() || !licenseNumber.trim()) {
      setRegisterError('All fields are required');
      return;
    }
    setRegistering(true);
    setRegisterError('');
    try {
      const data = await driverService.registerDriver({
        vehicleType: vehicleType.trim(),
        licenseNumber: licenseNumber.trim(),
      });
      setDriverProfile(data);
      toast.success('DRIVER REGISTERED SUCCESSFULLY');
    } catch (err) {
      setRegisterError(err.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleGoOnline = async () => {
    try {
      const data = await driverService.goOnline();
      setDriverProfile((prev) => ({ ...prev, ...data }));
      toast.success('YOU ARE NOW ONLINE');
    } catch (err) {
      toast.error(err.message || 'Failed to go online');
    }
  };

  const handleGoOffline = async () => {
    try {
      const data = await driverService.goOffline();
      setDriverProfile((prev) => ({ ...prev, ...data }));
      toast.success('YOU ARE NOW OFFLINE');
    } catch (err) {
      toast.error(err.message || 'Failed to go offline');
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      const data = await driverService.acceptOrder(orderId);
      setActiveOrder(data);
      toast.success('ORDER ACCEPTED');
    } catch (err) {
      toast.error(err.message || 'Failed to accept order');
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      await driverService.markDelivered(orderId);
      setActiveOrder(null);
      toast.success('ORDER MARKED AS DELIVERED');
      fetchDriverData();
    } catch (err) {
      toast.error(err.message || 'Failed to mark as delivered');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-velvet-wine flex justify-center items-center">
        <div className="text-center space-y-4">
          <svg className="animate-spin h-10 w-10 text-impossible-red mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-blush-highlight uppercase tracking-[0.02em] text-xs font-bold">
            LOADING DRIVER DATA...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-velvet-wine flex flex-col justify-center items-center text-center px-4">
        <span className="text-5xl mb-4">⚠️</span>
        <h2 className="text-blush-highlight text-lg uppercase tracking-[0.02em] font-bold">
          Error loading dashboard
        </h2>
        <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mt-2 mb-6">
          {error}
        </p>
        <Button variant="outline" size="md" onClick={fetchDriverData}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!driverProfile) {
    return (
      <div className="min-h-screen bg-velvet-wine page-enter select-none">
        <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
          <div className="border-b border-butcher-black pb-6 mb-8">
            <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
              ◂ DRIVER REGISTRATION ▸
            </p>
            <h1 className="text-[32px] md:text-[48px] font-bold uppercase tracking-[0.02em] text-bone-white mt-2">
              Driver Registration
            </h1>
          </div>
          <div className="max-w-md mx-auto">
            <Card className="bg-burgundy-stage border border-butcher-black p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-bold uppercase tracking-[0.02em] text-bone-white border-b border-butcher-black pb-3">
                Complete Your Profile
              </h2>
              <form onSubmit={handleRegister} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium uppercase tracking-[0.02em] text-blush-highlight mb-2">
                    Vehicle Type <span className="text-impossible-red ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    value={vehicleType}
                    onChange={(e) => { setVehicleType(e.target.value); setRegisterError(''); }}
                    placeholder="e.g. CAR, BIKE, SCOOTER"
                    className={`w-full bg-velvet-wine border text-bone-white placeholder-blush-highlight/40 rounded-[12px] px-4 py-3 text-sm tracking-[0.02em] focus:outline-none focus:border-impossible-red transition-colors ${registerError ? 'border-impossible-red' : 'border-butcher-black'}`}
                    required
                    disabled={registering}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium uppercase tracking-[0.02em] text-blush-highlight mb-2">
                    License Number <span className="text-impossible-red ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    value={licenseNumber}
                    onChange={(e) => { setLicenseNumber(e.target.value); setRegisterError(''); }}
                    placeholder="ENTER YOUR DRIVER'S LICENSE NUMBER"
                    className={`w-full bg-velvet-wine border text-bone-white placeholder-blush-highlight/40 rounded-[12px] px-4 py-3 text-sm tracking-[0.02em] focus:outline-none focus:border-impossible-red transition-colors ${registerError ? 'border-impossible-red' : 'border-butcher-black'}`}
                    required
                    disabled={registering}
                  />
                </div>
                {registerError && (
                  <div className="bg-impossible-red/20 border border-impossible-red/30 text-impossible-red text-xs font-bold uppercase tracking-[0.02em] p-3 rounded-[12px]">
                    {registerError}
                  </div>
                )}
                <Button type="submit" variant="primary" size="lg" fullWidth loading={registering}>
                  Register as Driver
                </Button>
              </form>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-butcher-black pb-6 mb-8">
          <div>
            <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
              ◂ DRIVER CONTROL PANEL ▸
            </p>
            <h1 className="text-[32px] md:text-[48px] font-bold uppercase leading-[0.9] tracking-[0.02em] text-bone-white mt-2">
              Driver Dashboard
            </h1>
            <p className="text-blush-highlight/60 text-sm uppercase tracking-[0.02em] mt-2">
              Welcome, {user?.email?.split('@')[0]?.toUpperCase() || 'DRIVER'}
            </p>
          </div>
          <div className="flex gap-2">
            {driverProfile.isOnline ? (
              <Button variant="danger" size="sm" onClick={handleGoOffline}>
                Go Offline
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={handleGoOnline}>
                Go Online
              </Button>
            )}
          </div>
        </div>

        {/* Status + Profile Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 md:p-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚚</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">Status</p>
                <p className={`text-lg font-bold mt-1 ${driverProfile.isOnline ? 'text-green-400' : 'text-blush-highlight/40'}`}>
                  {driverProfile.isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 md:p-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🛵</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">Vehicle</p>
                <p className="text-lg font-bold text-bone-white mt-1 uppercase tracking-[0.02em]">
                  {driverProfile.vehicleType || 'N/A'}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 md:p-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📋</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">License</p>
                <p className="text-lg font-bold text-bone-white mt-1 uppercase tracking-[0.02em]">
                  {driverProfile.licenseNumber || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Order */}
        <div className="mb-8">
          <h2 className="text-lg font-bold uppercase tracking-[0.02em] text-blush-highlight mb-4 border-b border-butcher-black pb-2">
            Active Order
          </h2>
          {activeOrder ? (
            <Card className="bg-burgundy-stage border border-butcher-black p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-blush-highlight/60 uppercase tracking-[0.02em] font-bold">Order ID</p>
                  <p className="text-bone-white font-bold uppercase tracking-[0.02em]">
                    #{activeOrder.id?.slice(-6)?.toUpperCase() || activeOrder.id}
                  </p>
                </div>
                <span className="bg-green-500/20 text-green-300 border border-green-500/30 text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px]">
                  Active
                </span>
              </div>
              {activeOrder.restaurantName && (
                <div>
                  <p className="text-xs text-blush-highlight/60 uppercase tracking-[0.02em] font-bold">Restaurant</p>
                  <p className="text-bone-white text-sm tracking-[0.02em]">{activeOrder.restaurantName}</p>
                </div>
              )}
              {activeOrder.deliveryAddress && (
                <div>
                  <p className="text-xs text-blush-highlight/60 uppercase tracking-[0.02em] font-bold">Delivery Address</p>
                  <p className="text-bone-white text-sm tracking-[0.02em]">{activeOrder.deliveryAddress}</p>
                </div>
              )}
              {activeOrder.totalAmount && (
                <div>
                  <p className="text-xs text-blush-highlight/60 uppercase tracking-[0.02em] font-bold">Total</p>
                  <p className="text-impossible-red font-bold text-lg tracking-[0.02em]">
                    {formatCurrency(activeOrder.totalAmount)}
                  </p>
                </div>
              )}
              {activeOrder.status === 'OUT_FOR_DELIVERY' && (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => handleMarkDelivered(activeOrder.id)}
                >
                  Mark as Delivered
                </Button>
              )}
            </Card>
          ) : (
            <EmptyState message="No active order. Go online to receive delivery requests." />
          )}
        </div>

        {/* Available Orders (dummy for now - when online) */}
        {driverProfile.isOnline && !activeOrder && (
          <div className="mb-8">
            <h2 className="text-lg font-bold uppercase tracking-[0.02em] text-blush-highlight mb-4 border-b border-butcher-black pb-2">
              Available Orders
            </h2>
            <EmptyState message="Waiting for new orders... Check back shortly." />
          </div>
        )}

        {/* Order History */}
        <div>
          <h2 className="text-lg font-bold uppercase tracking-[0.02em] text-blush-highlight mb-4 border-b border-butcher-black pb-2">
            Delivery History
          </h2>
          {orderHistory.length === 0 ? (
            <EmptyState message="No completed deliveries yet." />
          ) : (
            <div className="space-y-4">
              {orderHistory.map((order) => (
                <Card key={order.id} className="bg-burgundy-stage border border-butcher-black p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-bone-white uppercase tracking-[0.02em]">
                      Order #{order.id?.slice(-6)?.toUpperCase() || order.id}
                    </span>
                    <span className="text-[10px] text-blush-highlight/40">
                      {formatDate(order.createdAt || order.date)}
                    </span>
                  </div>
                  {order.restaurantName && (
                    <p className="text-xs text-blush-highlight/60 tracking-[0.02em]">
                      {order.restaurantName}
                    </p>
                  )}
                  {order.totalAmount && (
                    <p className="text-sm font-bold text-impossible-red tracking-[0.02em]">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  )}
                  {order.status && (
                    <span className={`inline-block text-[10px] font-bold uppercase tracking-[0.02em] px-2 py-0.5 rounded-[15px] w-fit ${
                      order.status === 'DELIVERED'
                        ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                        : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                    }`}>
                      {order.status}
                    </span>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
