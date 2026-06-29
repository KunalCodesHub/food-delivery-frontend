// src/pages/Orders.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { useFetch } from '../hooks/useFetch';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import {
  formatCurrency,
  formatDate,
  getStatusColor,
} from '../utils/helpers';
import { ORDER_STATUS, ORDER_STATUS_LABELS, ROUTES } from '../utils/constants';
import toast from 'react-hot-toast';

export default function Orders() {
  // Fetch my orders
  const {
    data: orders = [],
    loading,
    error,
    refetch,
  } = useFetch(() => orderService.getMyOrders(), []);

  const [expandedOrders, setExpandedOrders] = useState([]);
  const [cancellingIds, setCancellingIds] = useState([]);

  // Sort orders newest first
  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
  );

  const toggleExpand = (orderId) => {
    setExpandedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('ARE YOU SURE YOU WANT TO CANCEL THIS ORDER?')) return;

    setCancellingIds((prev) => [...prev, orderId]);
    try {
      await orderService.cancelOrder(orderId);
      toast.success('ORDER CANCELLED');
      refetch();
    } catch (err) {
      toast.error(err.message || 'FAILED TO CANCEL ORDER');
    } finally {
      setCancellingIds((prev) => prev.filter((id) => id !== orderId));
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
            LOADING ORDERS...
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
          Error loading orders
        </h2>
        <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mt-2 mb-6">
          {error}
        </p>
        <Button variant="outline" size="md" onClick={refetch}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none pb-16">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="border-b border-butcher-black pb-6 mb-8 flex justify-between items-end">
          <div>
            <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
              ◂ HISTORY & TRACKING ▸
            </p>
            <h1 className="text-[32px] md:text-[48px] font-bold uppercase tracking-[0.02em] text-bone-white mt-2">
              My Orders
            </h1>
          </div>
          <span className="text-xs font-bold bg-burgundy-stage text-blush-highlight/60 border border-butcher-black rounded-[15px] px-3 py-1">
            {orders.length} TOTAL
          </span>
        </div>

        {sortedOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-burgundy-stage border border-butcher-black rounded-[12px] p-6 max-w-xl mx-auto">
            <span className="text-6xl mb-6">📦</span>
            <h2 className="text-blush-highlight text-lg uppercase tracking-[0.02em] font-bold mb-2">
              No orders placed yet
            </h2>
            <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mb-8 max-w-sm leading-relaxed">
              You haven't placed any orders yet. Head over to our restaurants tab to discover something delicious.
            </p>
            <Link to={ROUTES.RESTAURANTS}>
              <Button variant="primary" size="md">
                Find Food
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl mx-auto">
            {sortedOrders.map((order) => {
              const isExpanded = expandedOrders.includes(order.id);
              const isCancelling = cancellingIds.includes(order.id);
              const orderDateStr = order.createdAt || order.date;
              const items = order.items || [];

              // Generate short items summary
              const itemsSummary = items
                .map((i) => `${i.menuItem?.name || 'Item'} x${i.quantity}`)
                .join(', ');

              return (
                <Card
                  key={order.id}
                  className="bg-burgundy-stage border border-butcher-black flex flex-col gap-4 overflow-hidden"
                >
                  {/* Top strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-butcher-black/60 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-bone-white uppercase tracking-[0.02em]">
                          ORDER #{order.id.slice(-6).toUpperCase()}
                        </span>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-[0.02em] px-2 py-0.5 rounded-[15px] border ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {ORDER_STATUS_LABELS[order.status] || order.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-blush-highlight/40 uppercase tracking-[0.02em] mt-1">
                        Placed on {formatDate(orderDateStr)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-blush-highlight/60 uppercase tracking-[0.02em] block">
                        TOTAL
                      </span>
                      <span className="text-sm font-bold text-bone-white">
                        {formatCurrency(order.totalAmount || order.total)}
                      </span>
                    </div>
                  </div>

                  {/* Mid block summary */}
                  <div className="flex justify-between items-center gap-4 text-xs">
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-blush-highlight uppercase tracking-[0.02em] block">
                        Restaurant
                      </span>
                      <span className="text-bone-white text-sm font-medium uppercase tracking-[0.02em]">
                        {order.restaurantName || `Restaurant #${order.restaurantId}`}
                      </span>
                      <span className="text-blush-highlight/60 block mt-1 truncate">
                        {itemsSummary}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleExpand(order.id)}
                      className="text-blush-highlight hover:text-impossible-red transition-colors flex items-center gap-1 cursor-pointer font-bold uppercase tracking-[0.02em] text-[10px]"
                    >
                      {isExpanded ? 'Hide Details' : 'Show Details'}
                      <svg
                        className={`w-4 h-4 transform transition-transform ${
                          isExpanded ? 'rotate-180' : 'rotate-0'
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>

                  {/* Expand Details panel */}
                  {isExpanded && (
                    <div className="border-t border-butcher-black pt-4 mt-1 space-y-4 bg-butcher-black/20 -mx-4 px-4 md:-mx-6 md:px-6 py-4">
                      {/* Itemized List */}
                      <div>
                        <h4 className="text-[10px] font-bold text-blush-highlight uppercase tracking-[0.02em] mb-2">
                          Order Items
                        </h4>
                        <div className="space-y-2">
                          {items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs text-blush-highlight/85">
                              <span>
                                {item.menuItem?.name || `Item #${item.menuItemId}`}{' '}
                                <span className="font-bold text-bone-white">x{item.quantity}</span>
                              </span>
                              <span className="font-medium text-bone-white">
                                {formatCurrency((item.menuItem?.price || item.price || 0) * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Delivery Address */}
                      <div>
                        <h4 className="text-[10px] font-bold text-blush-highlight uppercase tracking-[0.02em] mb-1">
                          Delivery Address
                        </h4>
                        <p className="text-xs text-bone-white uppercase tracking-[0.02em]">
                          {order.deliveryAddress}
                        </p>
                      </div>

                      {/* Payment Method */}
                      <div>
                        <h4 className="text-[10px] font-bold text-blush-highlight uppercase tracking-[0.02em] mb-1">
                          Payment Method
                        </h4>
                        <p className="text-xs text-bone-white uppercase tracking-[0.02em]">
                          {order.paymentMethod?.replace(/_/g, ' ')}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Actions strip */}
                  <div className="border-t border-butcher-black/60 pt-3 flex justify-end gap-2">
                    {/* Cancel button */}
                    {order.status === ORDER_STATUS.PENDING && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleCancelOrder(order.id)}
                        loading={isCancelling}
                      >
                        Cancel Order
                      </Button>
                    )}

                    {/* Leave Review Link */}
                    {order.status === ORDER_STATUS.DELIVERED && (
                      <Link to={`/restaurants/${order.restaurantId}`}>
                        <Button variant="outline" size="sm">
                          Leave a Review
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
