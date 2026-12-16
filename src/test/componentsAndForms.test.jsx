import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import Home from '../pages/Home';
import Contact from '../pages/Contact';
import TermsAndConditions from '../pages/TermsAndConditions';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import ReturnAndRefundPolicy from '../pages/ReturnAndRefundPolicy';
import ShippingPolicy from '../pages/ShippingPolicy';
import Chocolates from '../pages/Chocolates';
import Cakes from '../pages/Cakes';
import ProductCard from '../components/ProductCard';
import ProductDetails from '../pages/ProductDetails';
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

  it('renders 3-slide Hero carousel with accessible controls, priority/lazy images, and pause/play', () => {
    wrap(<Hero />);
    const carousel = screen.getByRole('region', { name: /Chockie Ganache featured collections/i });
    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel');

    const slides = screen.getAllByRole('group', { hidden: true });
    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveAttribute('aria-label', '1 of 3');
    expect(slides[1]).toHaveAttribute('aria-label', '2 of 3');
    expect(slides[2]).toHaveAttribute('aria-label', '3 of 3');

    // First slide uses h1, others use h2
    expect(screen.getByRole('heading', { level: 1, name: /Cakes for every celebration/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Fudgy, rich, homemade brownies/i, hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Homemade chocolates, made to melt/i, hidden: true })).toBeInTheDocument();

    // First image eager+high priority, others lazy, each inside a <picture> with mobile source
    const imgs = carousel.querySelectorAll('img');
    const mobileSources = carousel.querySelectorAll('picture source[media="(max-width: 767px)"]');
    expect(mobileSources).toHaveLength(3);
    expect(mobileSources[0]).toHaveAttribute('srcset', '/images/slide-cakes-mobile.jpg');
    expect(mobileSources[1]).toHaveAttribute('srcset', '/images/slide-brownies-mobile.jpg');
    expect(mobileSources[2]).toHaveAttribute('srcset', '/images/slide-chocolates-mobile.jpg');

    expect(imgs[0]).toHaveAttribute('src', '/images/slide-cakes.jpg');
    expect(imgs[0]).toHaveAttribute('loading', 'eager');
    expect(imgs[0]).toHaveAttribute('fetchpriority', 'high');
    expect(imgs[0].className).toContain('aspect-square');
    expect(imgs[1]).toHaveAttribute('src', '/images/slide-brownies.jpg');
    expect(imgs[1]).toHaveAttribute('loading', 'lazy');
    expect(imgs[2]).toHaveAttribute('src', '/images/slide-chocolates.jpg');
    expect(imgs[2]).toHaveAttribute('loading', 'lazy');

    // Next / Previous / Dot navigation & looping
    const nextButtons = screen.getAllByRole('button', { name: /Next slide/i });
    fireEvent.click(nextButtons[0]);
    expect(slides[1]).toHaveAttribute('aria-hidden', 'false');
    expect(slides[0]).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Go to slide 3' }));
    expect(slides[2]).toHaveAttribute('aria-hidden', 'false');

    fireEvent.click(nextButtons[0]);
    expect(slides[0]).toHaveAttribute('aria-hidden', 'false'); // Loops back to slide 1

    const prevButtons = screen.getAllByRole('button', { name: /Previous slide/i });
    fireEvent.click(prevButtons[0]);
    expect(slides[2]).toHaveAttribute('aria-hidden', 'false'); // Loops backward to slide 3

    // Pause / Play button
    const pauseBtn = screen.getByRole('button', { name: /Pause slideshow/i });
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(pauseBtn);
    expect(screen.getByRole('button', { name: /Play slideshow/i })).toHaveAttribute('aria-pressed', 'true');

    // WhatsApp CTA buttons with slide-specific encoded messages
    const cakesWa = screen.getByRole('link', { name: /Order cakes on WhatsApp \(opens in a new tab\)/i, hidden: true });
    expect(cakesWa).toHaveAttribute(
      'href',
      `https://wa.me/919035405857?text=${encodeURIComponent('Hi Chockie Ganache, I would like to order cakes.')}`
    );
    expect(cakesWa).toHaveAttribute('target', '_blank');
    expect(cakesWa).toHaveAttribute('rel', 'noopener noreferrer');

    const browniesWa = screen.getByRole('link', { name: /Order brownies on WhatsApp \(opens in a new tab\)/i, hidden: true });
    expect(browniesWa).toHaveAttribute(
      'href',
      `https://wa.me/919035405857?text=${encodeURIComponent('Hi Chockie Ganache, I would like to order brownies.')}`
    );

    const chocsWa = screen.getByRole('link', { name: /Order chocolates on WhatsApp \(opens in a new tab\)/i, hidden: true });
    expect(chocsWa).toHaveAttribute(
      'href',
      `https://wa.me/919035405857?text=${encodeURIComponent('Hi Chockie Ganache, I would like to order chocolates.')}`
    );
  });

  it('auto-advances Hero carousel every 6 seconds and resets timer on manual interaction', () => {
    vi.useFakeTimers();
    try {
      wrap(<Hero />);
      const slides = screen.getAllByRole('group', { hidden: true });
      expect(slides[0]).toHaveAttribute('aria-hidden', 'false');

      // Advance 6s -> moves to slide 2
      act(() => {
        vi.advanceTimersByTime(6000);
      });
      expect(slides[1]).toHaveAttribute('aria-hidden', 'false');

      // Advance 4s, then manually click dot 1 -> should reset 6s timer
      act(() => {
        vi.advanceTimersByTime(4000);
      });
      fireEvent.click(screen.getByRole('button', { name: 'Go to slide 1' }));
      expect(slides[0]).toHaveAttribute('aria-hidden', 'false');

      // After 3s more, should STILL be on slide 1 (because timer restarted on click)
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(slides[0]).toHaveAttribute('aria-hidden', 'false');

      // After remaining 3s (6s total since click), advances to slide 2
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(slides[1]).toHaveAttribute('aria-hidden', 'false');
    } finally {
      vi.useRealTimers();
    }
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
    expect(screen.getByText('Homemade chocolates, cakes and brownies in Bangalore.')).toBeInTheDocument();
    const footerTagline = screen.getByText(/Homemade Chocolates & Cakes/i);
    expect(footerTagline.className).toContain('whitespace-nowrap');
    const footerPhone = screen.getByRole('link', { name: /\+91 90354 05857/ });
    expect(footerPhone.className).toContain('whitespace-nowrap');
    expect(footerPhone.className).toContain('min-h-[44px]');
    // Duplicate bottom-bar policy links removed (kept only in Policies column)
    expect(screen.getAllByRole('link', { name: 'Privacy Policy' })).toHaveLength(1);
    expect(screen.getAllByRole('link', { name: 'Terms and Conditions' })).toHaveLength(1);
  });

  it('omits the old top announcement bar above Header', () => {
    wrap(<Header />);
    expect(screen.queryByText(/Custom Cakes, Homemade Chocolates, Brownies & Fudges/i)).not.toBeInTheDocument();
  });
});

describe('ProductCard & Shop Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders ProductCard with selected size price, updates price on size change, and adds selected size to cart', () => {
    wrap(<ProductCard product={products.find((p) => p.id === 'choc-plain-dark')} />);
    expect(screen.getByText('Plain Dark')).toBeInTheDocument();
    const priceEl = screen.getByText('₹180');
    expect(priceEl).toBeInTheDocument();
    expect(priceEl).toHaveAttribute('aria-live', 'polite');
    expect(screen.queryByText(/From ₹/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Pre-order only')).not.toBeInTheDocument();
    expect(screen.getByText('Pre-order')).toBeInTheDocument();

    const btn500 = screen.getByRole('button', { name: '500 g' });
    const btn1kg = screen.getByRole('button', { name: '1 kg' });
    expect(btn500.className).toContain('min-h-[44px]');
    expect(btn1kg.className).toContain('min-h-[44px]');

    fireEvent.click(btn500);
    expect(screen.getByText('₹360')).toBeInTheDocument();

    fireEvent.click(btn1kg);
    expect(screen.getByText('₹720')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));
    expect(screen.getByRole('button', { name: /Added/i })).toBeInTheDocument();

    const savedCart = JSON.parse(localStorage.getItem('chockie_ganache_cart_v2'));
    expect(savedCart).toHaveLength(1);
    expect(savedCart[0]).toMatchObject({ id: 'choc-plain-dark', size: '1 kg', price: 720, qty: 1 });
  });

  it('matches ProductCard and ProductDetails price for the same selected size', () => {
    const cake = products.find((p) => p.id === 'cake-red-velvet');
    const { unmount } = wrap(<ProductCard product={cake} />);
    fireEvent.click(screen.getAllByRole('button', { name: '2 kg' })[0]);
    expect(screen.getAllByText('₹2,400')[0]).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/product/cake-red-velvet']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    fireEvent.click(screen.getAllByRole('button', { name: '2 kg' })[0]);
    expect(screen.getAllByText('₹2,400')[0]).toBeInTheDocument();
  });

  it('renders price-on-request cakes with Enquire on WhatsApp instead of Add to Cart', () => {
    const carrot = products.find((p) => p.id === 'cake-carrot');
    wrap(<ProductCard product={carrot} />);
    expect(screen.getByText('Price on request via WhatsApp')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Enquire on WhatsApp/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add to Cart/i })).not.toBeInTheDocument();
  });

  it('uses unique cake and jar cake images for all 12 cake products with no placeholders', () => {
    const expectedImages = {
      'cake-red-velvet': '/images/cake-red-velvet.jpg',
      'cake-chocolate-truffle': '/images/cake-chocochip-truffle.jpg',
      'cake-chocolate-mousse': '/images/chocolate-mousse.jpg',
      'cake-black-forest': '/images/black-forest-cake.jpg',
      'cake-white-forest': '/images/cake-white-forest.jpg',
      'cake-pineapple': '/images/pineapple-cake.jpg',
      'jar-red-velvet': '/images/red-velvet-jar.jpg',
      'jar-chocolate-truffle': '/images/chocolate-truffle-jar-cake.jpg',
      'jar-chocolate-mousse': '/images/chocolate-mousse-jar.jpg',
      'jar-black-forest': '/images/black-forest-jar-cake.jpg',
      'jar-white-forest': '/images/white-forest-jar.jpg',
      'jar-pineapple': '/images/pineapple-jar-cake.jpg'
    };

    for (const [id, src] of Object.entries(expectedImages)) {
      const p = products.find((item) => item.id === id);
      const { unmount } = wrap(<ProductCard product={p} />);
      const img = screen.getByRole('img', { name: p.imageAlt });
      expect(img).toHaveAttribute('src', src);
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(screen.queryByText(/Photo coming soon/i)).not.toBeInTheDocument();
      unmount();
    }
  });

  it('filters by sub-category and search on Chocolates page', () => {
    wrap(<Chocolates />);
    const chocCount = products.filter((p) => p.category === 'chocolates').length;
    expect(chocCount).toBe(11);
    expect(screen.getByText('Blueberry')).toBeInTheDocument();
    expect(screen.getByText('Cranberry')).toBeInTheDocument();
    expect(screen.getByText('Strawberry')).toBeInTheDocument();
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${chocCount} products`)
    ).toBeInTheDocument();

    // Select Premium Chocolates sub-category
    fireEvent.click(screen.getByRole('button', { name: /Premium Chocolates/i }));
    const premiumCount = products.filter(
      (p) => p.category === 'chocolates' && p.categoryLabel === 'Premium Chocolates'
    ).length;
    expect(premiumCount).toBe(8);
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${premiumCount} products`)
    ).toBeInTheDocument();

    // Search within Premium Chocolates
    fireEvent.change(screen.getByLabelText('Search chocolates...'), { target: { value: 'Dark Roasted' } });
    expect(screen.getByText('Dark Roasted Almond')).toBeInTheDocument();
  });

  it('supports Blueberry and Cranberry View pages and adding both to cart', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/product/choc-blueberry']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Blueberry' })).toBeInTheDocument();
    expect(screen.getByText('₹550')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: '500 g' })[0]);
    expect(screen.getAllByText('₹1,100')[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);
    unmount();

    render(
      <MemoryRouter initialEntries={['/product/choc-cranberry']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Cranberry' })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: '1 kg' })[0]);
    expect(screen.getAllByText('₹2,200')[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);

    const savedCart = JSON.parse(localStorage.getItem('chockie_ganache_cart_v2'));
    expect(savedCart).toHaveLength(2);
    expect(savedCart[0]).toMatchObject({ id: 'choc-blueberry', size: '500 g', price: 1100 });
    expect(savedCart[1]).toMatchObject({ id: 'choc-cranberry', size: '1 kg', price: 2200 });
  });

  it('hides thumbnails on Chocolate Truffle Cake and supports Baked Cheese Cake card, View page, and cart', () => {
    const { unmount: unmountCakes } = wrap(<Cakes />);
    expect(screen.getByText('Baked Cheese Cake')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /All\s*16/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Birthday & Anniversary Cakes\s*10/i })).toBeInTheDocument();
    unmountCakes();

    const { unmount: unmountTruffle } = render(
      <MemoryRouter initialEntries={['/product/cake-chocolate-truffle']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Chocolate Truffle Cake' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Chocolate Truffle Cake 1/i })).not.toBeInTheDocument();
    unmountTruffle();

    render(
      <MemoryRouter initialEntries={['/product/cake-baked-cheese']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Baked Cheese Cake' })).toBeInTheDocument();
    expect(screen.getByText('Rich, creamy baked cheesecake, freshly made to order.')).toBeInTheDocument();
    expect(screen.getAllByText('₹1,200')[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: '1.5 kg' })[0]);
    expect(screen.getAllByText('₹1,800')[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);

    const savedCart = JSON.parse(localStorage.getItem('chockie_ganache_cart_v2'));
    expect(savedCart.some((i) => i.id === 'cake-baked-cheese' && i.size === '1.5 kg' && i.price === 1800)).toBe(true);
  });

  it('uses nut-milk.jpg for Nut Milk and supports Strawberry card, View page, and cart', () => {
    const nutMilk = products.find((p) => p.id === 'choc-nut-milk');
    expect(nutMilk.image).toBe('/images/nut-milk.jpg');
    expect(nutMilk.gallery).toEqual(['/images/nut-milk.jpg']);

    const { unmount: unmountNut } = render(
      <MemoryRouter initialEntries={['/product/choc-nut-milk']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Nut Milk' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: nutMilk.imageAlt })).toHaveAttribute('src', '/images/nut-milk.jpg');
    expect(screen.queryByRole('img', { name: /Nut Milk homemade chocolate 1/i })).not.toBeInTheDocument();
    unmountNut();

    render(
      <MemoryRouter initialEntries={['/product/choc-strawberry']}>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Strawberry' })).toBeInTheDocument();
    expect(screen.getByText('Creamy strawberry chocolate with a sweet, fruity flavour.')).toBeInTheDocument();
    expect(screen.getByText('₹550')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: '500 g' })[0]);
    expect(screen.getAllByText('₹1,100')[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: '1 kg' })[0]);
    expect(screen.getAllByText('₹2,200')[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);

    const savedCart = JSON.parse(localStorage.getItem('chockie_ganache_cart_v2'));
    expect(savedCart.some((i) => i.id === 'choc-strawberry' && i.size === '1 kg' && i.price === 2200)).toBe(true);
  });

  it('updates Premium Chocolate card prices across all 3 sizes (250 g, 500 g, 1 kg)', () => {
    const prem = products.find((p) => p.id === 'choc-dark-roasted-almond');
    wrap(<ProductCard product={prem} />);
    expect(screen.getByText('₹550')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '500 g' }));
    expect(screen.getByText('₹1,100')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '1 kg' }));
    expect(screen.getByText('₹2,200')).toBeInTheDocument();
  });
});

describe('Floating Chatbots', () => {
  it('renders WhatsApp floating icon with correct business URL', () => {
    wrap(<WhatsAppFloat />);
    const link = screen.getByRole('link', { name: /Chat with us on WhatsApp/i });
    expect(link.getAttribute('href')).toContain('https://wa.me/919035405857?text=');
  });

  it('opens HelperChatbot with Online header, welcome message, typing indicator, minimise/close, and no chips/disclaimer', async () => {
    wrap(<HelperChatbot />);
    expect(screen.queryByText(/Need help\? Ask us!/i)).not.toBeInTheDocument();
    const toggleBtn = screen.getByRole('button', { name: 'Open Chockie Assistant chat' });
    expect(toggleBtn).not.toHaveAttribute('title');
    fireEvent.click(toggleBtn);
    expect(screen.getByText('Online')).toBeInTheDocument();
    const welcomeEl = screen.getByText('Hello! Welcome to Chockie Ganache. How can I help you today?');
    expect(welcomeEl).toBeInTheDocument();
    const messagesBox = welcomeEl.closest('[aria-live="polite"]');
    expect(messagesBox.className).toContain('min-h-[40vh]');
    expect(messagesBox.className).toContain('sm:min-h-[280px]');
    expect(messagesBox.className).toContain('pb-6');
    expect(messagesBox.className).toContain('overflow-y-auto');
    expect(screen.queryByText(/Automated assistant\./i)).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Suggested questions/i })).not.toBeInTheDocument();

    const input = screen.getByPlaceholderText('Type your message...');
    fireEvent.change(input, { target: { value: 'how many cakes are there' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getByRole('status', { name: /Chockie Assistant is typing/i })).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByText(/10 celebration cakes/i)).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    // Minimise keeps conversation
    fireEvent.click(screen.getAllByRole('button', { name: /Minimise Chockie Assistant/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Open Chockie Assistant/i }));
    expect(screen.getByText('how many cakes are there')).toBeInTheDocument();

    // Close clears conversation
    fireEvent.click(screen.getByRole('button', { name: /Close Chockie Assistant/i }));
    fireEvent.click(screen.getByRole('button', { name: /Open Chockie Assistant/i }));
    expect(screen.queryByText('how many cakes are there')).not.toBeInTheDocument();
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

describe('Policy Pages & Footer Links', () => {
  it('renders Footer with Policies column and aria-current="page" on active policy link', () => {
    render(
      <MemoryRouter initialEntries={['/shipping-policy']}>
        <CartProvider>
          <Footer />
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Policies' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Terms and Conditions' })[0]).toHaveAttribute('href', '/terms-and-conditions');
    expect(screen.getAllByRole('link', { name: 'Privacy Policy' })[0]).toHaveAttribute('href', '/privacy-policy');
    expect(screen.getByRole('link', { name: 'Return and Refund Policy' })).toHaveAttribute('href', '/return-and-refund-policy');
    const shippingLink = screen.getByRole('link', { name: 'Shipping Policy' });
    expect(shippingLink).toHaveAttribute('href', '/shipping-policy');
    expect(shippingLink).toHaveAttribute('aria-current', 'page');
  });

  it('renders all 4 policy pages with single h1, effective date, and unique document title', () => {
    const cases = [
      { Component: TermsAndConditions, title: 'Terms and Conditions' },
      { Component: PrivacyPolicy, title: 'Privacy Policy' },
      { Component: ReturnAndRefundPolicy, title: 'Return and Refund Policy' },
      { Component: ShippingPolicy, title: 'Shipping Policy' }
    ];

    for (const { Component, title } of cases) {
      const { unmount } = wrap(<Component />);
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(title);
      expect(document.title).toBe(`${title} | Chockie Ganache`);
      expect(screen.getAllByText(/1[56] December 2026/)).toHaveLength(1);
      unmount();
    }
  });
});
