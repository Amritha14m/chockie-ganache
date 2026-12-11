import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import Home from '../pages/Home';
import Contact from '../pages/Contact';
import Shop from '../pages/Shop';
import ProductCard from '../components/ProductCard';
import WhatsAppFloat from '../components/WhatsAppFloat';
import HelperChatbot from '../components/HelperChatbot';
import ContactForm from '../components/ContactForm';
import { products } from '../data/products';

function wrap(ui, initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <CartProvider>{ui}</CartProvider>
    </MemoryRouter>
  );
}

describe('Header & Footer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Header with About Us second, no Shop dropdown, and Cart count', () => {
    wrap(<Header />);
    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
    const links = Array.from(nav.querySelectorAll('a')).map((a) => a.textContent.trim());
    expect(links).toEqual(['Home', 'About Us', 'Shop', 'Cakes', 'Chocolates', 'Brownies', 'Contact Us']);
    expect(screen.getAllByRole('link', { name: 'Shop' })[0]).toHaveAttribute('href', '/shop');
    expect(screen.queryByText('All Products')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open Shopping Cart/i })).toHaveTextContent('0');
  });

  it('renders Hero with official chockieganache-hero.mp4 video uncropped at full width', () => {
    wrap(<Hero />);
    const video = screen.getByLabelText(/Chockie Ganache official hero banner video/i);
    const source = video.querySelector('source');
    expect(source).toHaveAttribute('src', '/videos/chockieganache-hero.mp4');
    expect(video.className).toContain('w-full');
    expect(video.className).toContain('h-auto');
    expect(video.className).not.toContain('object-cover');
    expect(video.className).not.toContain('w-[100vw]');
  });

  it('omits enquiry form from Home page and includes it with map on Contact page', () => {
    wrap(<Home />);
    expect(screen.queryByRole('button', { name: /Send Enquiry/i })).not.toBeInTheDocument();

    wrap(<Contact />);
    expect(screen.getByRole('button', { name: /Send Enquiry/i })).toBeInTheDocument();
    expect(screen.getByTitle('Chockie Ganache Shop Location Map')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Directions/i })).toHaveAttribute(
      'href',
      expect.stringContaining('google.com/maps')
    );
  });

  it('renders Footer with Powered by Grexotix linking only Grexotix to https://grexotix.com/', () => {
    wrap(<Footer />);
    const grexLink = screen.getByRole('link', { name: 'Grexotix' });
    expect(grexLink).toHaveAttribute('href', 'https://grexotix.com/');
    expect(grexLink).toHaveAttribute('target', '_blank');
    expect(grexLink).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('ProductCard & Shop Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders ProductCard without any prices and adds to cart', () => {
    wrap(<ProductCard product={products.find((p) => p.id === 'choc-blueberry')} />);
    expect(screen.getByText('Blueberry Chocolate')).toBeInTheDocument();
    expect(screen.queryByText(/₹|Rs\./i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));
    expect(screen.getByRole('button', { name: /Added/i })).toBeInTheDocument();
  });

  it('filters by left-side category, search, and sorting on Shop page', () => {
    wrap(<Shop />);
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${products.length} products`)
    ).toBeInTheDocument();

    // Select Cakes in sidebar
    fireEvent.click(screen.getByRole('button', { name: /Cakes/i }));
    const cakeCount = products.filter((p) => p.category === 'cakes').length;
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${cakeCount} products`)
    ).toBeInTheDocument();

    // Search within Cakes
    fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'Red Velvet' } });
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === 'Showing 1 products')
    ).toBeInTheDocument();
    expect(screen.getByText('Red Velvet Cream Cake')).toBeInTheDocument();
  });
});

describe('Floating Chatbots', () => {
  it('renders WhatsApp floating icon with correct business URL', () => {
    wrap(<WhatsAppFloat />);
    const link = screen.getByRole('link', { name: /Chat with us on WhatsApp/i });
    expect(link.getAttribute('href')).toContain('https://wa.me/919035405857?text=');
  });

  it('opens HelperChatbot via AI robot button, shows typing then welcome message, keeps quick options visible, and falls back to WhatsApp', async () => {
    wrap(<HelperChatbot />);
    fireEvent.click(screen.getByRole('button', { name: /Open AI virtual assistant/i }));
    expect(screen.getByText(/typing\.\.\./i)).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByText(/Hi there! 👋 Welcome to Chockie Ganache/i)).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    fireEvent.click(screen.getByRole('button', { name: 'What cakes are available?' }));
    expect(screen.getAllByText(/Classic Dark Chocolate Ganache Cake/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'What cakes are available?' })).toBeInTheDocument();

    // Unknown question triggers WhatsApp fallback without inventing info
    fireEvent.change(screen.getByLabelText('Ask a question'), { target: { value: 'Do you sell pizza?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getByRole('link', { name: /Ask on WhatsApp/i })).toBeInTheDocument();
  });
});

describe('ContactForm Validation & Submission', () => {
  it('validates fields and handles both backend failure and success', async () => {
    wrap(<ContactForm />);

    // Empty submit
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/fill in all required fields/i);

    // Invalid email
    fireEvent.change(screen.getByPlaceholderText('Your full name'), { target: { value: 'Ananya' } });
    fireEvent.change(screen.getByPlaceholderText('+91 9XXXXXXXXX'), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'bad-email' } });
    fireEvent.change(screen.getByPlaceholderText(/Share your event date/i), { target: { value: 'Need a 1kg cake.' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/valid email address/i);

    // Backend failure
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      json: async () => ({ ok: false, message: 'Server mail delivery failed.' })
    });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'ananya@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Server mail delivery failed/i);
    });

    // Backend success
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true, message: 'Thank you! Your enquiry has been sent.' })
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Thank you! Your enquiry has been sent/i);
    });

    fetchMock.mockRestore();
  });
});
