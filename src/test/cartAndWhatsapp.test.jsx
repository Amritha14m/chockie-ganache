import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider, useCart } from '../context/CartContext';
import ShoppingCart, { getTomorrowIstIsoDate } from '../components/ShoppingCart';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl } from '../services/whatsappService';
import { products } from '../data/products';

function CartHarness() {
  const { cartItems, totalCount, addToCart, updateQty, removeItem, clearCart } = useCart();
  return (
    <div>
      <span data-testid="count">{totalCount}</span>
      <span data-testid="items-len">{cartItems.length}</span>
      <button type="button" onClick={() => addToCart(products[0], '100 g', 1)}>Add Choc 100g</button>
      <button type="button" onClick={() => addToCart(products[0], '500 g', 2)}>Add Choc 500g</button>
      <button type="button" onClick={() => updateQty(0, 1)}>Inc First</button>
      <button type="button" onClick={() => removeItem(0)}>Remove First</button>
      <button type="button" onClick={clearCart}>Clear</button>
    </div>
  );
}

describe('Shopping Cart Context & Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds products, merges duplicate product+variant, updates qty, removes, and clears', () => {
    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');

    fireEvent.click(screen.getByText('Add Choc 100g'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    // Adding same product + same size merges qty instead of duplicating
    fireEvent.click(screen.getByText('Add Choc 100g'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    // Adding same product with a different size creates a separate cart line
    fireEvent.click(screen.getByText('Add Choc 500g'));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByTestId('items-len')).toHaveTextContent('2');

    fireEvent.click(screen.getByText('Inc First'));
    expect(screen.getByTestId('count')).toHaveTextContent('5');

    fireEvent.click(screen.getByText('Remove First'));
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    fireEvent.click(screen.getByText('Clear'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('persists cart to localStorage, restores valid items, and quietly drops removed products', () => {
    localStorage.setItem(
      'chockie_ganache_cart_v2',
      JSON.stringify([
        { id: 'choc-plain-dark', name: 'Plain Dark', qty: 3, image: '/images/choc-dark-molded.jpg' },
        { id: 'removed-fudge', name: 'Old Fudge', qty: 2, image: '/images/choc-milk-almond.jpg' }
      ])
    );

    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('3');
  });

  it('handles invalid JSON in localStorage gracefully', () => {
    localStorage.setItem('chockie_ganache_cart_v2', '{broken-json');

    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });
});

describe('WhatsApp Order Generation & Validation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('generates URL-encoded WhatsApp order URL with prices, total, address, and date', () => {
    const items = [
      { id: 'choc-plain-dark', name: 'Plain Dark', price: 180, qty: 2 },
      { id: 'cake-red-velvet', name: 'Red Velvet Cake', price: 1200, qty: 1 }
    ];
    const customer = {
      name: 'Praveen',
      phone: '9876543210',
      deliveryAddress: '12 MG Road, Indiranagar, Bangalore 560038',
      orderType: 'Pickup',
      preferredDate: '2026-12-15',
      notes: 'Evening pickup'
    };

    const msg = buildWhatsAppOrderMessage(items, customer);
    expect(msg).toContain('New Pre-order from Chockie Ganache website');
    expect(msg).toContain('Pre-order only');
    expect(msg).toContain('Name: Praveen');
    expect(msg).toContain('Mobile: 9876543210');
    expect(msg).toContain('Order Type: Pickup');
    expect(msg).toContain('Delivery Address: 12 MG Road, Indiranagar, Bangalore 560038');
    expect(msg).toContain('Delivery / Pickup Date: 2026-12-15');
    expect(msg).toContain('1. Plain Dark');
    expect(msg).toContain('Quantity: 2 (₹360)');
    expect(msg).toContain('2. Red Velvet Cake');
    expect(msg).toContain('Quantity: 1 (₹1,200)');
    expect(msg).toContain('Estimated Total: ₹1,560');
    expect(msg).toContain('Agreed to Terms and Conditions: Yes');

    const url = buildWhatsAppOrderUrl(items, customer);
    expect(url.startsWith('https://wa.me/919035405857?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(msg);
  });

  it('renders empty cart state when cart has no items', () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <ShoppingCart />
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByText(/Your Cart Is Empty/i)).toBeInTheDocument();
  });

  it('validates customer details and opens WhatsApp URL without clearing cart', () => {
    localStorage.setItem(
      'chockie_ganache_cart_v2',
      JSON.stringify([{ id: 'choc-plain-dark', name: 'Plain Dark', price: 180, qty: 2, image: '/images/choc-dark-molded.jpg' }])
    );
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <MemoryRouter>
        <CartProvider>
          <ShoppingCart />
        </CartProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('All orders are pre-orders. Delivery starts from tomorrow onwards.')).toBeInTheDocument();

    // Invalid phone test
    fireEvent.change(screen.getByPlaceholderText('Your full name'), { target: { value: 'Praveen' } });
    fireEvent.change(screen.getByPlaceholderText(/10-digit mobile/i), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(screen.getByText(/valid 10-digit mobile number/i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();

    // Short address test
    fireEvent.change(screen.getByPlaceholderText(/10-digit mobile/i), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText(/Delivery address/i), { target: { value: 'Short' } });
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(screen.getByText(/at least 10 characters/i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();

    // Past / today date rejected
    fireEvent.change(screen.getByLabelText(/Delivery address/i), {
      target: { value: '45 Church Street, Bangalore 560001' }
    });
    const todayIst = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
    fireEvent.change(screen.getByLabelText(/Delivery Date/i), { target: { value: todayIst } });
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(screen.getByText(/Please choose a delivery date from tomorrow onwards\./i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();

    // Missing Terms agreement blocked, error shown, focus moved to checkbox, aria-describedby linked
    const tomorrowIst = getTomorrowIstIsoDate();
    fireEvent.change(screen.getByLabelText(/Delivery Date/i), { target: { value: tomorrowIst } });
    const termsCheckbox = screen.getByRole('checkbox', { name: /I agree to the Terms and Conditions/i });
    expect(termsCheckbox).not.toBeChecked();
    const termsLinks = screen.getAllByRole('link', { name: 'Terms and Conditions' });
    expect(termsLinks[0]).toHaveAttribute('target', '_blank');
    expect(termsLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');

    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    const termsErr = screen.getByText('Please agree to the Terms and Conditions to continue.');
    expect(termsErr).toBeInTheDocument();
    expect(termsCheckbox).toHaveFocus();
    expect(termsCheckbox).toHaveAttribute('aria-describedby', termsErr.getAttribute('id'));
    expect(openSpy).not.toHaveBeenCalled();

    // Valid submit after checking Terms
    fireEvent.click(termsCheckbox);
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy.mock.calls[0][0]).toContain('https://wa.me/919035405857?text=');
    expect(screen.getByText(/Selected Items \(2\)/i)).toBeInTheDocument();

    openSpy.mockRestore();
  });
});
