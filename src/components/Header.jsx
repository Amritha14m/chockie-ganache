import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Menu, X, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useCart } from '../context/CartContext';
import { assetUrl } from '../utils/assetUrl';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/cakes', label: 'Cakes' },
  { to: '/chocolates', label: 'Chocolates' },
  { to: '/brownies', label: 'Brownies' },
  { to: '/contact', label: 'Contact Us' }
];

export default function Header() {
  const { totalCount, openDrawer, toastMessage, dismissToast } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartBouncing, setCartBouncing] = useState(false);
  const prevCountRef = useRef(totalCount);
  const topBarRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const updateHeaderHeight = () => {
      const topH = topBarRef.current ? topBarRef.current.offsetHeight : 0;
      const hdrH = headerRef.current ? headerRef.current.offsetHeight : 0;
      const total = topH + hdrH;
      if (total > 0) {
        document.documentElement.style.setProperty('--site-header-height', `${total}px`);
      }
    };
    updateHeaderHeight();
    window.addEventListener('resize', updateHeaderHeight, { passive: true });
    return () => window.removeEventListener('resize', updateHeaderHeight);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (totalCount > prevCountRef.current) {
      setCartBouncing(true);
      const timer = setTimeout(() => setCartBouncing(false), 500);
      prevCountRef.current = totalCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = totalCount;
    return undefined;
  }, [totalCount]);

  const navLinkClass = ({ isActive }) =>
    `relative text-[18px] xl:text-[19px] font-medium transition-colors py-1.5 whitespace-nowrap after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[2px] after:bg-choc-gold after:origin-left after:transition-transform after:duration-300 ${
      isActive
        ? 'text-choc-gold-dark font-semibold after:scale-x-100'
        : 'text-choc-dark hover:text-choc-gold-dark after:scale-x-0 hover:after:scale-x-100'
    }`;

  return (
    <>
      <div
        ref={topBarRef}
        className="bg-choc-dark text-choc-cream text-xs tracking-normal sm:tracking-wide py-2 px-3 sm:px-4 text-center border-b border-choc-gold/30 break-words"
      >
        Custom Cakes, Homemade Chocolates, Brownies &amp; Fudges &middot; WhatsApp:{' '}
        <span className="text-choc-gold-light font-medium">{siteConfig.phoneDisplay}</span>
      </div>

      <header
        ref={headerRef}
        className={`sticky top-0 z-40 bg-choc-cream border-b border-choc-rich/15 transition-shadow duration-300 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-4 lg:px-6 h-[72px] sm:h-[84px] flex items-center justify-between gap-1.5 sm:gap-4 lg:gap-6">
          {/* Prominent Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3.5 shrink-0" onClick={() => setMobileOpen(false)}>
            <img
              src={assetUrl('/logo/logo.jpg')}
              alt="Chockie Ganache Logo"
              className="w-9 h-9 min-[360px]:w-10 min-[360px]:h-10 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-choc-gold shadow-sm shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-display text-[17px] min-[360px]:text-[20px] min-[390px]:text-[22px] md:text-2xl font-bold text-choc-dark leading-tight whitespace-nowrap">
                {siteConfig.brandName}
              </span>
              <span className="hidden md:block text-xs tracking-[0.12em] sm:tracking-[0.16em] uppercase text-choc-gold-dark">
                {siteConfig.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — About Us second, no Shop dropdown */}
          <nav className="hidden lg:flex items-center justify-center gap-4 xl:gap-7 flex-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Cart & Mobile Toggle */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              className={`inline-flex items-center justify-center gap-1 md:gap-2 min-w-[44px] min-h-[44px] px-2 md:px-4 py-2 rounded-control bg-choc-dark text-choc-cream text-[15px] md:text-[18px] font-semibold tracking-wide uppercase hover:bg-choc-cocoa transition-colors ${
                cartBouncing ? 'cart-bounce' : ''
              }`}
              aria-label={`Cart, ${totalCount} items`}
            >
              <ShoppingBag className="w-5 h-5 md:w-4 md:h-4 text-choc-gold-light shrink-0" />
              <span className="hidden md:inline">Cart</span>
              <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-pill bg-choc-gold text-choc-dark text-xs font-bold">
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-sm text-choc-dark hover:bg-choc-ivory transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 bg-choc-cream border-t border-choc-rich/15 ${
            mobileOpen ? 'max-h-[440px] opacity-100' : 'max-h-0 opacity-0 border-t-0'
          }`}
        >
          <div className="w-[94%] mx-auto px-2 py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-2 text-[18px] font-medium text-choc-dark hover:bg-choc-ivory rounded-sm transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-2 text-[18px] font-semibold text-choc-gold-dark hover:bg-choc-ivory rounded-sm transition-colors"
            >
              Cart ({totalCount})
            </Link>
          </div>
        </div>
      </header>

      {/* Cart Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-24 right-4 z-50 max-w-sm bg-choc-dark text-choc-cream border border-choc-gold/60 rounded-card shadow-xl px-4 py-3 flex items-center gap-3 transition-all duration-300"
        >
          <CheckCircle2 className="w-5 h-5 text-choc-gold-light shrink-0" />
          <p className="text-xs leading-snug flex-1">{toastMessage}</p>
          <button
            type="button"
            onClick={openDrawer}
            className="text-xs font-semibold text-choc-gold-light underline shrink-0"
          >
            View Cart
          </button>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss"
            className="text-choc-cream/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
