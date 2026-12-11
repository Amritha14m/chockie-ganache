import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function Footer() {
  return (
    <footer className="bg-choc-dark text-choc-cream/85 pt-14 pb-24 sm:pb-10 border-t border-choc-gold/30">
      <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-choc-cream/15">
          <div>
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img
                src={assetUrl('/logo/logo.jpg')}
                alt="Chockie Ganache Logo"
                className="w-11 h-11 rounded-full object-cover border border-choc-gold"
              />
              <div>
                <div className="font-display text-lg font-bold text-choc-cream">
                  {siteConfig.brandName}
                </div>
                <div className="text-xs tracking-[0.1em] sm:tracking-[0.16em] uppercase text-choc-gold-light break-words">
                  Homemade Chocolates &amp; Cakes
                </div>
              </div>
            </Link>
            <p className="text-sm text-choc-cream/75 leading-relaxed">
              Crafting homemade chocolates, celebration cakes, fudges, and brownies in Bangalore since {siteConfig.establishedYear} with ethically sourced ingredients and care.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-choc-gold-light transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-choc-gold-light transition-colors">About Us</Link></li>
              <li><Link to="/shop" className="hover:text-choc-gold-light transition-colors">Our Products</Link></li>
              <li><Link to="/cart" className="hover:text-choc-gold-light transition-colors">Shopping Cart</Link></li>
              <li><Link to="/contact" className="hover:text-choc-gold-light transition-colors">Contact &amp; Bulk Orders</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Collections</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/cakes" className="hover:text-choc-gold-light transition-colors">Signature Cakes</Link></li>
              <li><Link to="/chocolates" className="hover:text-choc-gold-light transition-colors">Artisanal Chocolates</Link></li>
              <li><Link to="/brownies" className="hover:text-choc-gold-light transition-colors">Roasted Nut Brownies</Link></li>
              <li><Link to="/shop?category=fudges" className="hover:text-choc-gold-light transition-colors">Chocolate Fudges</Link></li>
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Visit &amp; Contact</h3>
            <p className="text-sm text-choc-cream/80 mb-2 break-words">
              {siteConfig.addressLine1}<br />
              {siteConfig.addressLine2}
            </p>
            <p className="text-sm mb-2">
              Phone / WhatsApp:{' '}
              <a href={siteConfig.phoneHref} className="text-choc-gold-light hover:underline">
                {siteConfig.phoneDisplay}
              </a>
            </p>
            <p className="text-sm space-y-1">
              <a href={`mailto:${siteConfig.emailPrimary}`} className="block hover:text-choc-gold-light break-all">
                {siteConfig.emailPrimary}
              </a>
              <a href={`mailto:${siteConfig.emailSecondary}`} className="block hover:text-choc-gold-light break-all">
                {siteConfig.emailSecondary}
              </a>
            </p>
          </div>
        </div>

        <div className="pt-6 sm:pl-24 sm:pr-[96px] flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-[16px] sm:text-[17px] leading-relaxed text-choc-cream/75">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
            <div>
              Copyright &copy; {new Date().getFullYear()} {siteConfig.brandName}. All Rights Reserved.
            </div>
            <div>
              Powered by{' '}
              <a
                href={siteConfig.grexotixUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-choc-gold-light hover:text-choc-cream underline decoration-choc-gold/50 underline-offset-4 transition-colors"
              >
                Grexotix
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-choc-gold-light transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-choc-gold-light transition-colors">
              Terms &amp; Delivery Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
