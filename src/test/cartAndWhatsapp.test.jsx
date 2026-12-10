import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider, useCart } from '../context/CartContext';
import ShoppingCart from '../components/ShoppingCart';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl } from '../services/whatsappService';
import { products } from '../data/products';

function CartHarness() {
  const { cartItems, totalCount, addToCart, updateQty, removeItem, clearCart } = useCart();
  return (
    <div>
      <span data-testid="count">{totalCount}</span>
      <span data-testid="items-len">{cartItems.length}</span>
      <button type="button" onClick={() => addToCart(products[0], '1 kg', 1)}>Add Cake 1kg</button>
      <button type="button" onClick={() => addToCart(products[0], '500 g', 2)}>Add Cake 500g</button>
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

    fireEvent.click(screen.getByText('Add Cake 1kg'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    // Adding same product + variant merges qty instead of duplicating
    fireEvent.click(screen.getByText('Add Cake 1kg'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    // Adding different variant creates a second line item
    fireEvent.click(screen.getByText('Add Cake 500g'));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByTestId('items-len')).toHaveTextContent('2');

    fireEvent.click(screen.getByText('Inc First'));
    expect(screen.getByTestId('count')).toHaveTextContent('5');

    fireEvent.click(screen.getByText('Remove First'));
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    fireEvent.click(screen.getByText('Clear'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('persists cart to localStorage and restores on mount', () => {
    localStorage.setItem(
      'chockie_ganache_cart_v2',
      JSON.stringify([{ id: 'choc-blueberry', name: 'Blueberry Chocolate', variant: '100 g', qty: 3, image: '/images/choc-white-stars.jpg' }])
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

  it('generates URL-encoded WhatsApp order URL with correct business number and NO prices', () => {
    const items = [
      { id: 'choc-blueberry', name: 'Blueberry Chocolate', variant: '100 g', price: 200, qty: 2 },
      { id: 'cake-dark-ganache', name: 'Classic Dark Chocolate Ganache Cake', variant: '1 kg', price: null, qty: 1 }
    ];
    const customer = {
      name: 'Praveen',
      phone: '9876543210',
      email: 'praveen@example.com',
      orderType: 'Pickup',
      preferredDate: '2026-12-15',
      notes: 'Evening pickup'
    };

    const msg = buildWhatsAppOrderMessage(items, customer);
    expect(msg).toContain('Name: Praveen');
    expect(msg).toContain('Mobile: 9876543210');
    expect(msg).toContain('Order Type: Pickup');
    expect(msg).toContain('1. Blueberry Chocolate (100 g)');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain('2. Classic Dark Chocolate Ganache Cake (1 kg)');
    expect(msg).not.toMatch(/₹|Rs\.|Subtotal|TOTAL ESTIMATED/i);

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
      JSON.stringify([{ id: 'choc-blueberry', name: 'Blueberry Chocolate', variant: '100 g', qty: 2, image: '/images/choc-white-stars.jpg' }])
    );
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <MemoryRouter>
        <CartProvider>
          <ShoppingCart />
        </CartProvider>
      </MemoryRouter>
    );

    // Invalid phone test
    fireEvent.change(screen.getByPlaceholderText('Your full name'), { target: { value: 'Praveen' } });
    fireEvent.change(screen.getByPlaceholderText(/10-digit mobile/i), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(screen.getByText(/valid 10-digit mobile number/i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();

    // Valid submit
    fireEvent.change(screen.getByPlaceholderText(/10-digit mobile/i), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy.mock.calls[0][0]).toContain('https://wa.me/919035405857?text=');
    expect(screen.getByText(/Selected Items \(2\)/i)).toBeInTheDocument();

    openSpy.mockRestore();
  });
});
