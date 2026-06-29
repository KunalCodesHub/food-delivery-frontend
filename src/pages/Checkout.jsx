// src/pages/Checkout.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import {
  DELIVERY_FEE,
  TAX_RATE,
  ROUTES,
  PAYMENT_METHODS,
} from '../utils/constants';
import {
  formatCurrency,
  calculateSubtotal,
  calculateTax,
  calculateTotal,
} from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cart, cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]); // Default to CASH_ON_DELIVERY
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // If cart is empty, redirect back to cart
  if (cartItems.length === 0 && !submitting) {
    return <Navigate to={ROUTES.CART} replace />;
  }

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!address.street.trim()) newErrors.street = 'Street address is required';
    if (!address.city.trim()) newErrors.city = 'City is required';
    if (!address.state.trim()) newErrors.state = 'State is required';
    if (!address.zipCode.trim()) newErrors.zipCode = 'ZIP Code is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('PLEASE FILL IN ALL ADDRESS FIELDS');
      return;
    }

    setSubmitting(true);
    const formattedAddress = `${address.street}, ${address.city}, ${address.state} - ${address.zipCode}`;

    const orderData = {
      restaurantId: cart.restaurantId,
      deliveryAddress: formattedAddress,
      paymentMethod: paymentMethod,
      items: cartItems.map((item) => ({
        menuItemId: item.menuItem.id,
        quantity: item.quantity,
      })),
    };

    try {
      await orderService.placeOrder(orderData);
      // Success
      await clearCart();
      toast.success('ORDER PLACED SUCCESSFULLY');
      navigate(ROUTES.ORDERS);
    } catch (err) {
      toast.error(err.message || 'FAILED TO PLACE ORDER');
    } finally {
      setSubmitting(false);
    }
  };

  const subtotal = calculateSubtotal(cartItems);
  const tax = calculateTax(subtotal);
  const total = calculateTotal(subtotal, DELIVERY_FEE, tax);

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="border-b border-butcher-black pb-6 mb-8">
          <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
            ◂ FINAL STEP ▸
          </p>
          <h1 className="text-[32px] md:text-[48px] font-bold uppercase tracking-[0.02em] text-bone-white mt-2">
            Checkout
          </h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Main Details Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Section 1: Address */}
            <Card className="bg-burgundy-stage border border-butcher-black p-6 space-y-4">
              <h2 className="text-base font-bold uppercase tracking-[0.02em] text-bone-white border-b border-butcher-black pb-3">
                1. Delivery Address
              </h2>
              
              <div className="space-y-4">
                <Input
                  label="Street Address"
                  type="text"
                  name="street"
                  value={address.street}
                  onChange={handleAddressChange}
                  error={errors.street}
                  placeholder="ENTER STREET AND HOUSE NUMBER..."
                  disabled={submitting}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="City"
                    type="text"
                    name="city"
                    value={address.city}
                    onChange={handleAddressChange}
                    error={errors.city}
                    placeholder="ENTER CITY..."
                    disabled={submitting}
                    required
                  />

                  <Input
                    label="State"
                    type="text"
                    name="state"
                    value={address.state}
                    onChange={handleAddressChange}
                    error={errors.state}
                    placeholder="ENTER STATE..."
                    disabled={submitting}
                    required
                  />

                  <Input
                    label="ZIP Code"
                    type="text"
                    name="zipCode"
                    value={address.zipCode}
                    onChange={handleAddressChange}
                    error={errors.zipCode}
                    placeholder="ENTER ZIP..."
                    disabled={submitting}
                    required
                  />
                </div>
              </div>
            </Card>

            {/* Section 2: Payment Selector */}
            <Card className="bg-burgundy-stage border border-butcher-black p-6 space-y-4">
              <h2 className="text-base font-bold uppercase tracking-[0.02em] text-bone-white border-b border-butcher-black pb-3">
                2. Payment Method
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: 'CASH_ON_DELIVERY', label: 'CASH ON DELIVERY', desc: 'Pay when delivered' },
                  { id: 'CARD', label: 'DEBIT/CREDIT CARD', desc: 'Pay with saved cards' },
                  { id: 'WALLET', label: 'DIGITAL WALLET', desc: 'Pay using wallet balance' },
                ].map((method) => {
                  const isChecked = paymentMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`
                        border rounded-[12px] p-4 flex flex-col justify-between cursor-pointer transition-all duration-200
                        ${
                          isChecked
                            ? 'bg-impossible-red/10 border-impossible-red'
                            : 'bg-butcher-black/40 border-butcher-black hover:border-blush-highlight/20'
                        }
                      `}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase text-bone-white tracking-[0.02em]">
                          {method.label}
                        </span>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={isChecked}
                          onChange={() => setPaymentMethod(method.id)}
                          className="text-impossible-red focus:ring-impossible-red border-butcher-black bg-velvet-wine w-4 h-4 cursor-pointer"
                          disabled={submitting}
                        />
                      </div>
                      <span className="text-[10px] text-blush-highlight/50 uppercase tracking-[0.02em]">
                        {method.desc}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>

          </div>

          {/* Section 3: Read-only Order Summary Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="bg-burgundy-stage border border-butcher-black p-6 flex flex-col gap-5 select-none h-fit">
              <h2 className="text-base font-bold uppercase tracking-[0.02em] text-bone-white border-b border-butcher-black pb-3">
                3. Order Summary
              </h2>

              {/* Items List */}
              <div className="space-y-3.5 border-b border-butcher-black pb-4 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-start gap-3 text-xs tracking-[0.02em]">
                    <span className="text-blush-highlight font-medium uppercase truncate max-w-[160px]">
                      {item.menuItem?.name} <span className="font-bold text-bone-white">x{item.quantity}</span>
                    </span>
                    <span className="font-bold text-bone-white">
                      {formatCurrency(item.menuItem?.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-3 text-xs tracking-[0.02em] text-blush-highlight">
                <div className="flex justify-between items-center">
                  <span>SUBTOTAL</span>
                  <span className="font-bold text-bone-white">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>DELIVERY FEE</span>
                  <span className="font-bold text-bone-white">{formatCurrency(DELIVERY_FEE)}</span>
                </div>

                <div className="flex justify-between items-center border-b border-butcher-black pb-3">
                  <span>TAX</span>
                  <span className="font-bold text-bone-white">{formatCurrency(tax)}</span>
                </div>

                <div className="flex justify-between items-center text-sm font-bold text-impossible-red pt-1">
                  <span>TOTAL</span>
                  <span className="text-lg">{formatCurrency(total)}</span>
                </div>
              </div>

              {/* Actions */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Place Order
              </Button>
            </Card>
          </div>

        </form>
      </main>
    </div>
  );
}
