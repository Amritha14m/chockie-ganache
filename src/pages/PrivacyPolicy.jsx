import React from 'react';
import { siteConfig } from '../config/siteConfig';

export default function PrivacyPolicy() {
  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-14 text-center border-b-2 border-choc-gold">
        <div className="max-w-3xl mx-auto px-4">
          <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">Legal</span>
          <h1 className="font-display text-4xl font-semibold text-choc-cream">Privacy Policy</h1>
        </div>
      </section>

      <section className="py-16 bg-choc-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white border border-choc-rich/15 rounded-lg p-8 sm:p-10 space-y-5 text-sm text-choc-muted leading-relaxed">
          <p>
            At {siteConfig.brandName}, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and protect your personal information when you visit our website, make a purchase, or interact with our business.
          </p>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">1. Information We Collect</h2>
          <p>We collect personal identification information (such as your name, email address, phone number, and delivery/pickup details) when you submit an enquiry or initiate an order, as well as local browser storage to preserve your shopping cart.</p>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">2. How We Use Your Information</h2>
          <p>We use your information to process and fulfill orders, respond to enquiries, and improve our products and customer support.</p>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">3. Data Protection &amp; Sharing</h2>
          <p>We do not sell, trade, or rent your personal information to third parties. Information is shared only with trusted service or delivery partners when necessary to fulfill your order, or when required by law.</p>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">4. Contact Us</h2>
          <p>For any privacy requests, email <a href={`mailto:${siteConfig.emailPrimary}`} className="text-choc-dark underline">{siteConfig.emailPrimary}</a> or call <a href={siteConfig.phoneHref} className="text-choc-dark underline">{siteConfig.phoneDisplay}</a>.</p>
        </div>
      </section>
    </>
  );
}
