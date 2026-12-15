import React from 'react';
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
  return (
    <CartProvider>
      <HashRouter>
        <div className="min-h-screen flex flex-col bg-choc-cream">
          <Header />
          <main className="flex-1">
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
