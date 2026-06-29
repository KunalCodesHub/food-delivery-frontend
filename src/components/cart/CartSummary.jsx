// src/components/cart/CartSummary.jsx
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useCart } from '../../context/CartContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import {
  DELIVERY_FEE,
  TAX_RATE,
  ROUTES,
} from '../../utils/constants';
import {
  formatCurrency,
  calculateSubtotal,
  calculateTax,
  calculateTotal,
} from '../../utils/helpers';

export function CartSummary({ cart }) {
  const navigate = useNavigate();
  const { clearCart, loading } = useCart();

  const items = cart?.items || [];
  const subtotal = calculateSubtotal(items);
  const tax = calculateTax(subtotal);
  const total = calculateTotal(subtotal, DELIVERY_FEE, tax);

  const handleCheckout = () => {
    navigate(ROUTES.CHECKOUT);
  };

  return (
    <Card className="bg-burgundy-stage border border-butcher-black flex flex-col gap-5 select-none h-fit">
      <h3 className="text-base font-bold uppercase tracking-[0.02em] text-bone-white border-b border-butcher-black pb-3">
        Order Summary
      </h3>

      {/* Breakdowns */}
      <div className="space-y-3.5 text-sm tracking-[0.02em]">
        <div className="flex justify-between items-center text-blush-highlight/75">
          <span>SUBTOTAL</span>
          <span className="font-bold text-bone-white">{formatCurrency(subtotal)}</span>
        </div>

        <div className="flex justify-between items-center text-blush-highlight/75">
          <span>DELIVERY FEE</span>
          <span className="font-bold text-bone-white">{formatCurrency(DELIVERY_FEE)}</span>
        </div>

        <div className="flex justify-between items-center text-blush-highlight/75 border-b border-butcher-black pb-3.5">
          <span>TAX ({(TAX_RATE * 100).toFixed(0)}%)</span>
          <span className="font-bold text-bone-white">{formatCurrency(tax)}</span>
        </div>

        <div className="flex justify-between items-center text-base font-bold text-impossible-red pt-1">
          <span>TOTAL</span>
          <span className="text-xl">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-2.5 mt-2">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={loading || items.length === 0}
          onClick={handleCheckout}
        >
          Proceed to Checkout
        </Button>

        <Button
          variant="secondary"
          size="md"
          fullWidth
          disabled={loading || items.length === 0}
          onClick={clearCart}
          className="border border-butcher-black"
        >
          Clear Cart
        </Button>
      </div>
    </Card>
  );
}

CartSummary.propTypes = {
  cart: PropTypes.shape({
    items: PropTypes.array,
    totalAmount: PropTypes.number,
    restaurantId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
};
