import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { businessInfo } from '../content/businessInfo';
import { assetUrl } from '../utils/assetUrl';

const POLICY_LINKS = [
  { to: '/terms-and-conditions', label: 'Terms and Conditions' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/return-and-refund-policy', label: 'Return and Refund Policy' },
  { to: '/shipping-policy', label: 'Shipping Policy' }
];

const footerNavClass = ({ isActive }) =>
  `inline-block rounded-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold ${
    isActive
      ? 'text-choc-gold-light font-semibold underline underline-offset-4'
      : 'hover:text-[#FFF8EF]'
  }`;

export default function Footer() {
  return (
    <footer className="bg-choc-dark text-[#F3E9DA] pt-14 pb-24 sm:pb-10 border-t border-choc-gold/30">
      <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10 pb-10 border-b border-choc-cream/15">
          <div className="rounded-card">
            <Link to="/" className="flex items-center gap-3 mb-4 rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">
              <img
                src={assetUrl('/logo/logo.jpg')}
                alt="Chockie Ganache Logo"
                className="w-11 h-11 rounded-pill object-cover border border-choc-gold"
              />
              <div>
                <div className="font-display text-lg font-bold text-[#F3E9DA]">
                  {businessInfo.name}
                </div>
                <div className="text-xs tracking-[0.1em] sm:tracking-[0.16em] uppercase text-choc-gold-light break-words">
                  Homemade Chocolates &amp; Cakes
                </div>
              </div>
            </Link>
            <p className="text-sm text-[#F3E9DA] leading-relaxed">
              Crafting homemade chocolates, celebration cakes, fudges, and brownies in Bangalore since {siteConfig.establishedYear} with ethically sourced ingredients and care.
            </p>
          </div>

          <div className="rounded-card">
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#F3E9DA]">
              <li><Link to="/" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">About Us</Link></li>
              <li><Link to="/cart" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Shopping Cart</Link></li>
              <li><Link to="/contact" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Contact &amp; Bulk Orders</Link></li>
            </ul>
          </div>

          <div className="rounded-card">
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Collections</h3>
            <ul className="space-y-2.5 text-sm text-[#F3E9DA]">
              <li><Link to="/cakes" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Signature Cakes</Link></li>
              <li><Link to="/chocolates" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Artisanal Chocolates</Link></li>
              <li><Link to="/brownies" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Roasted Nut Brownies</Link></li>
              <li><Link to="/chocolates" className="hover:text-[#FFF8EF] transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">Chocolate Fudges</Link></li>
            </ul>
          </div>

          <div className="rounded-card">
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Policies</h3>
            <ul className="space-y-2.5 text-sm text-[#F3E9DA]">
              {POLICY_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className={footerNavClass}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-card">
            <h3 className="font-display text-base font-semibold text-choc-gold-light mb-4">Visit &amp; Contact</h3>
            <p className="text-sm text-[#F3E9DA] mb-2 break-words">
              {businessInfo.address}
            </p>
            <p className="text-sm text-[#F3E9DA] mb-2">
              Phone / WhatsApp:{' '}
              <a href={businessInfo.phoneHref} className="text-choc-gold-light hover:text-[#FFF8EF] hover:underline rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">
                {businessInfo.phone}
              </a>
            </p>
            <p className="text-sm text-[#F3E9DA] space-y-1">
              <a href={`mailto:${businessInfo.email}`} className="block hover:text-[#FFF8EF] break-all rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">
                {businessInfo.email}
              </a>
              <a href={`mailto:${siteConfig.emailSecondary}`} className="block hover:text-[#FFF8EF] break-all rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold">
                {siteConfig.emailSecondary}
              </a>
            </p>
          </div>
        </div>

        <div className="pt-6 sm:pl-24 sm:pr-[96px] flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-[16px] sm:text-[17px] leading-relaxed text-[#F3E9DA] rounded-card">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
            <div>
              Copyright &copy; {new Date().getFullYear()} {businessInfo.name}. All Rights Reserved.
            </div>
            <div>
              Powered by{' '}
              <a
                href={siteConfig.grexotixUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-choc-gold-light hover:text-[#FFF8EF] underline decoration-choc-gold/50 underline-offset-4 transition-colors rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
              >
                Grexotix
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <NavLink to="/privacy-policy" className={footerNavClass}>
              Privacy Policy
            </NavLink>
            <NavLink to="/terms-and-conditions" className={footerNavClass}>
              Terms and Conditions
            </NavLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
