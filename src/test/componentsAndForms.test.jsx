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
import Chocolates from '../pages/Chocolates';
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
    expect(links).toEqual(['Home', 'About Us', 'Cakes', 'Chocolates', 'Brownies', 'Contact Us']);
    expect(screen.queryByRole('link', { name: 'Shop' })).not.toBeInTheDocument();
    expect(screen.queryByText('All Products')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cart, 0 items/i })).toHaveTextContent('0');
  });

  it('renders Hero with responsive picture banner capped at 765px max-height', () => {
    wrap(<Hero />);
    const img = screen.getByAltText(/Homemade cakes, brownies and chocolates from Chockie Ganache/i);
    expect(img).toHaveAttribute('src', '/images/hero-banner-mobile.jpg');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img.className).toContain('w-full');
    expect(img.className).toContain('h-auto');
    expect(img.className).toContain('md:max-h-[765px]');
    expect(img.className).toContain('md:object-cover');
    expect(img.className).toContain('md:object-[center_bottom]');

    const picture = img.closest('picture');
    const sources = Array.from(picture.querySelectorAll('source'));
    expect(sources[0]).toHaveAttribute('media', '(min-width: 768px)');
    expect(sources[0]).toHaveAttribute('srcset', '/images/hero-banner-desktop.jpg');
    expect(sources[1]).toHaveAttribute('media', '(max-width: 767px)');
    expect(sources[1]).toHaveAttribute('srcset', '/images/hero-banner-mobile.jpg');

    const wrapper = picture.parentElement;
    expect(wrapper.className).toContain('md:max-h-[765px]');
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

  it('renders ProductCard with formatted ₹ price and adds to cart', () => {
    wrap(<ProductCard product={products.find((p) => p.id === 'choc-plain-dark')} />);
    expect(screen.getByText('Plain Dark')).toBeInTheDocument();
    expect(screen.getByText('₹180')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));
    expect(screen.getByRole('button', { name: /Added/i })).toBeInTheDocument();
  });

  it('filters by sub-category and search on Chocolates page', () => {
    wrap(<Chocolates />);
    const chocCount = products.filter((p) => p.category === 'chocolates').length;
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${chocCount} products`)
    ).toBeInTheDocument();

    // Select Premium Chocolates sub-category
    fireEvent.click(screen.getByRole('button', { name: /Premium Chocolates/i }));
    const premiumCount = products.filter(
      (p) => p.category === 'chocolates' && p.categoryLabel === 'Premium Chocolates'
    ).length;
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${premiumCount} products`)
    ).toBeInTheDocument();

    // Search within Premium Chocolates
    fireEvent.change(screen.getByLabelText('Search chocolates...'), { target: { value: 'Dark Roasted' } });
    expect(screen.getByText('Dark Roasted Almond')).toBeInTheDocument();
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
    expect(screen.getAllByText(/Red Velvet Cake/i).length).toBeGreaterThan(0);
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
