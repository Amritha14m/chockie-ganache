import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, MessageSquare } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppOrderUrl } from '../services/whatsappService';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';
import { formatCurrency } from '../utils/formatPrice';
import ProductImagePlaceholder from './ProductImagePlaceholder';

/**
 * Returns tomorrow's date in YYYY-MM-DD format calculated in Indian Standard Time (Asia/Kolkata).
 */
export function getTomorrowIstIsoDate(now = new Date()) {
  const istToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
  const [y, m, d] = istToday.split('-').map(Number);
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1));
  return tomorrow.toISOString().slice(0, 10);
}

export default function ShoppingCart({ compact = false, onCloseDrawer }) {
  const { cartItems, pricedSubtotal, updateQty, removeItem, clearCart } = useCart();

  const tomorrowIst = useMemo(() => getTomorrowIstIsoDate(), []);

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    deliveryAddress: '',
    orderType: 'Delivery',
    preferredDate: '',
    notes: ''
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [termsError, setTermsError] = useState('');
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const termsCheckboxRef = useRef(null);

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setError('');
    setTermsError('');
    setSubmittedNotice(false);

    if (!customer.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const digits = customer.phone.replace(/\D/g, '');
    const normalizedDigits = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    if (normalizedDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (customer.deliveryAddress.trim().length < 10) {
      setError('Please enter your full delivery address (at least 10 characters).');
      return;
    }

    if (!customer.preferredDate || customer.preferredDate < tomorrowIst) {
      setError('Please choose a delivery date from tomorrow onwards.');
      return;
    }

    if (!agreedToTerms) {
      setTermsError('Please agree to the Terms and Conditions to continue.');
      termsCheckboxRef.current?.focus();
      return;
    }

    const url = buildWhatsAppOrderUrl(cartItems, customer);
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmittedNotice(true);
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <ShoppingBag className="w-12 h-12 text-choc-gold-dark mx-auto mb-3 opacity-80" />
        <h3 className="font-display text-xl font-semibold text-choc-dark mb-2">
          Your Cart Is Empty
        </h3>
        <p className="text-sm text-choc-muted mb-6">
          Explore our homemade chocolates, celebration cakes, brownies, and fudges to get started.
        </p>
        <Link
          to="/chocolates"
          onClick={onCloseDrawer}
          className="inline-block px-6 py-3 rounded-control bg-choc-dark text-choc-cream text-base font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
        >
          Browse Chocolates
        </Link>
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-6' : 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'}>
      {/* Cart Items List */}
      <div className={compact ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
        <div className="flex items-center justify-between pb-3 border-b border-choc-rich/15">
          <h3 className="font-display text-lg font-semibold text-choc-dark">
            Selected Items ({cartItems.reduce((s, i) => s + i.qty, 0)})
          </h3>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-choc-muted hover:text-red-700 underline"
          >
            Clear Cart
          </button>
        </div>

        {cartItems.map((item, idx) => (
          <div
            key={`${item.id}-${item.size || 'default'}`}
            className="flex gap-4 p-4 bg-white rounded-card border border-choc-rich/15 shadow-sm transition-all duration-200"
          >
            <div className="w-20 h-20 rounded-control overflow-hidden shrink-0 bg-choc-cream">
              {item.image ? (
                <img
                  src={assetUrl(item.image)}
                  alt={item.imageAlt || item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ProductImagePlaceholder name={item.name} className="p-1 text-[10px]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-semibold text-choc-dark truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs text-choc-muted">
                    {item.size ? `Size: ${item.size} · ` : ''}
                    {formatCurrency(item.price)} each
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label={`Remove ${item.name}`}
                  className="text-choc-muted hover:text-red-700 p-1 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="inline-flex items-center border border-choc-rich/20 rounded-control bg-choc-cream/50">
                  <button
                    type="button"
                    onClick={() => updateQty(idx, -1)}
                    aria-label="Decrease quantity"
                    className="p-1.5 hover:bg-choc-cream transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(idx, 1)}
                    aria-label="Increase quantity"
                    className="p-1.5 hover:bg-choc-cream transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="font-display text-base font-bold text-choc-dark">
                  {formatCurrency((Number(item.price) || 0) * item.qty)}
                </span>
              </div>
            </div>
          </div>
        ))}

        <div className="p-4 bg-white rounded-card border border-choc-gold/40">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold text-choc-dark">
              Estimated total
            </span>
            <span className="font-display text-xl font-bold text-choc-dark">
              {formatCurrency(pricedSubtotal)}
            </span>
          </div>
          <p className="text-xs text-choc-muted mt-1">
            Final price is confirmed on WhatsApp.
          </p>
        </div>
      </div>

      {/* Customer Details & WhatsApp Order Enquiry Form */}
      <div className={compact ? 'space-y-3' : 'lg:col-span-5 space-y-3'}>
        <p className="text-xs text-choc-muted">
          All orders are pre-orders. Delivery starts from tomorrow onwards.
        </p>
        <form
          onSubmit={handleOrderSubmit}
          noValidate
          className="bg-white p-5 sm:p-6 rounded-card border border-choc-rich/15 shadow-sm space-y-4"
        >
        <h3 className="font-display text-lg font-semibold text-choc-dark border-b border-choc-rich/10 pb-2">
          Customer Order Details
        </h3>

        <div>
          <label htmlFor="cart-name" className="block text-xs font-medium text-choc-dark mb-1">
            Full Name *
          </label>
          <input
            id="cart-name"
            type="text"
            required
            value={customer.name}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
            placeholder="Your full name"
            className="w-full px-3 py-2 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:ring-2 focus:ring-choc-gold/50 focus:border-choc-gold-dark"
          />
        </div>

        <div>
          <label htmlFor="cart-phone" className="block text-xs font-medium text-choc-dark mb-1">
            Mobile Number *
          </label>
          <input
            id="cart-phone"
            type="tel"
            required
            value={customer.phone}
            onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
            placeholder="10-digit mobile / WhatsApp number"
            className="w-full px-3 py-2 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:ring-2 focus:ring-choc-gold/50 focus:border-choc-gold-dark"
          />
        </div>

        <div>
          <label htmlFor="cart-address" className="block text-xs font-medium text-choc-dark mb-1">
            Delivery address *
          </label>
          <textarea
            id="cart-address"
            rows="3"
            required
            value={customer.deliveryAddress}
            onChange={(e) => setCustomer({ ...customer, deliveryAddress: e.target.value })}
            placeholder="House/Flat no., street, area, landmark, Bangalore PIN..."
            className="w-full px-3 py-2 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:ring-2 focus:ring-choc-gold/50 focus:border-choc-gold-dark"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="cart-order-type" className="block text-xs font-medium text-choc-dark mb-1">
              Preference *
            </label>
            <select
              id="cart-order-type"
              value={customer.orderType}
              onChange={(e) => setCustomer({ ...customer, orderType: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:ring-2 focus:ring-choc-gold/50 focus:border-choc-gold-dark"
            >
              <option value="Delivery">Delivery</option>
              <option value="Pickup">Pickup (Bangalore)</option>
            </select>
          </div>
          <div>
            <label htmlFor="cart-delivery-date" className="block text-xs font-medium text-choc-dark mb-1">
              Delivery Date *
            </label>
            <input
              id="cart-delivery-date"
              type="date"
              required
              min={tomorrowIst}
              value={customer.preferredDate}
              onChange={(e) => setCustomer({ ...customer, preferredDate: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:ring-2 focus:ring-choc-gold/50 focus:border-choc-gold-dark"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cart-notes" className="block text-xs font-medium text-choc-dark mb-1">
            Additional Notes (Optional)
          </label>
          <textarea
            id="cart-notes"
            rows="2"
            value={customer.notes}
            onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
            placeholder="Cake message, flavour notes, or special instructions..."
            className="w-full px-3 py-2 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:ring-2 focus:ring-choc-gold/50 focus:border-choc-gold-dark"
          />
        </div>

        <div>
          <label
            htmlFor="cart-terms-agree"
            className="min-h-[44px] flex items-center gap-3 cursor-pointer text-xs text-choc-dark select-none py-1"
          >
            <input
              ref={termsCheckboxRef}
              id="cart-terms-agree"
              type="checkbox"
              required
              checked={agreedToTerms}
              onChange={(e) => {
                setAgreedToTerms(e.target.checked);
                if (e.target.checked) setTermsError('');
              }}
              aria-invalid={Boolean(termsError)}
              aria-describedby={termsError ? 'cart-terms-error' : undefined}
              className="w-5 h-5 shrink-0 accent-choc-dark rounded border-choc-rich/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold focus-visible:ring-offset-2"
            />
            <span>
              I agree to the{' '}
              <Link
                to="/terms-and-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-choc-dark font-semibold underline hover:text-choc-gold-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold rounded-control"
              >
                Terms and Conditions
              </Link>
            </span>
          </label>
          {termsError && (
            <p
              id="cart-terms-error"
              role="alert"
              className="mt-1 text-xs text-red-700 bg-red-50 border border-red-200 rounded-sm px-3 py-2"
            >
              {termsError}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-sm px-3 py-2">
            {error}
          </p>
        )}

        {submittedNotice && (
          <p role="status" className="text-xs text-choc-dark bg-choc-cream border border-choc-gold rounded-sm px-3 py-2">
            WhatsApp order enquiry opened! Your cart remains saved here until you choose to clear it.
          </p>
        )}

        <p className="text-xs text-choc-muted leading-relaxed">
          By placing an order you agree to our{' '}
          <Link
            to="/terms-and-conditions"
            onClick={onCloseDrawer}
            className="text-choc-dark underline hover:text-choc-gold-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold rounded-control"
          >
            Terms and Conditions
          </Link>{' '}
          and{' '}
          <Link
            to="/privacy-policy"
            onClick={onCloseDrawer}
            className="text-choc-dark underline hover:text-choc-gold-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold rounded-control"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <button
          type="submit"
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-control bg-[#25D366] text-white text-base font-semibold uppercase tracking-wider hover:bg-[#20bd5a] transition-colors shadow-md"
        >
          <MessageSquare className="w-4 h-4" />
          Proceed to WhatsApp Order
        </button>

        <Link
          to="/chocolates"
          onClick={onCloseDrawer}
          className="block text-center text-xs font-medium text-choc-dark underline hover:text-choc-gold-dark"
        >
          Continue Shopping
        </Link>

        <p className="text-xs text-choc-muted leading-relaxed border-t border-choc-rich/10 pt-3">
          Note: Pricing and availability are confirmed via WhatsApp. Your order is confirmed only after {siteConfig.brandName} ({siteConfig.phoneDisplay}) responds and accepts it.
        </p>
        </form>
      </div>
    </div>
  );
}
