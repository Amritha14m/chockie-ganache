import React, { useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import WhatsAppFloat from './components/WhatsAppFloat';
import HelperChatbot from './components/HelperChatbot';

import Home from './pages/Home';
import Cakes from './pages/Cakes';
import Chocolates from './pages/Chocolates';
import Brownies from './pages/Brownies';
import ProductDetails from './pages/ProductDetails';
import About from './pages/About';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';
import ReturnAndRefundPolicy from './pages/ReturnAndRefundPolicy';
import ShippingPolicy from './pages/ShippingPolicy';

function ScrollToTop({ mainRef }) {
  const { pathname, hash } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (hash) return;

    if (typeof window.scrollTo === 'function') {
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try {
        window.scrollTo({ top: 0, left: 0, behavior: prefersReduced ? 'auto' : 'instant' });
      } catch {
        window.scrollTo(0, 0);
      }
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const mainEl = mainRef?.current;
    if (!mainEl) return;
    const heading = mainEl.querySelector('h1');
    const target = heading || mainEl;
    if (heading && !heading.hasAttribute('tabindex')) {
      heading.setAttribute('tabindex', '-1');
      heading.classList.add('focus:outline-none');
    }
    if (typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
  }, [pathname, hash, mainRef]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-transition">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Navigate to="/" replace />} />
        <Route path="/cakes" element={<Cakes />} />
        <Route path="/chocolates" element={<Chocolates />} />
        <Route path="/brownies" element={<Brownies />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/return-and-refund-policy" element={<ReturnAndRefundPolicy />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  );
}

export default function App() {
  const mainRef = useRef(null);

  return (
    <CartProvider>
      <HashRouter>
        <ScrollToTop mainRef={mainRef} />
        <div className="min-h-screen flex flex-col bg-choc-cream">
          <Header />
          <main ref={mainRef} tabIndex={-1} className="flex-1 focus:outline-none">
            <AnimatedRoutes />
          </main>
          <Footer />
          <CartDrawer />
          <WhatsAppFloat />
          <HelperChatbot />
        </div>
      </HashRouter>
    </CartProvider>
  );
}
