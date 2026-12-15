import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ShoppingCart from './ShoppingCart';

export default function CartDrawer() {
  const { drawerOpen, closeDrawer } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-choc-dark/60"
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <aside
        className="drawer-slide-in relative z-10 w-full max-w-md bg-choc-cream h-full flex flex-col shadow-2xl sm:rounded-l-card overflow-hidden"
        aria-label="Shopping Cart Drawer"
      >
        <div className="px-5 py-4 bg-white border-b border-choc-rich/15 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-choc-dark">Your Shopping Cart</h2>
            <Link
              to="/cart"
              onClick={closeDrawer}
              className="text-xs text-choc-gold-dark underline hover:text-choc-dark"
            >
              Open Full Cart Page &rarr;
            </Link>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close Cart Drawer"
            className="p-1.5 rounded-sm hover:bg-choc-ivory text-choc-dark"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <ShoppingCart compact onCloseDrawer={closeDrawer} />
        </div>
      </aside>
    </div>
  );
}
