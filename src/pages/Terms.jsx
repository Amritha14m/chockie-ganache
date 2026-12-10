import React from 'react';
import { siteConfig } from '../config/siteConfig';

export default function Terms() {
  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-14 text-center border-b-2 border-choc-gold">
        <div className="max-w-3xl mx-auto px-4">
          <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">Policies</span>
          <h1 className="font-display text-4xl font-semibold text-choc-cream">Terms &amp; Delivery Policy</h1>
        </div>
      </section>

      <section className="py-16 bg-choc-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white border border-choc-rich/15 rounded-lg p-8 sm:p-10 space-y-5 text-sm text-choc-muted leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-choc-dark">1. Order Processing Time</h2>
          <p>All orders are processed within 1–2 business days from the date the order is placed, excluding weekends and holidays. Orders placed after 3:00 PM (local time) will be processed on the next business day. Customised cake orders may require additional processing time.</p>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">2. Shipping &amp; Delivery</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Free standard shipping is available on orders over ₹1,000.</li>
            <li>Same-Day Delivery is available only in Bangalore for orders placed before 12:00 PM in eligible areas.</li>
            <li>Standard Shipping: 3–5 business days. Express Shipping: 1–2 business days.</li>
          </ul>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">3. Packaging</h2>
          <p>All chocolates are carefully packaged with insulated protection during warmer months to keep them fresh and intact.</p>
          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">4. Order Confirmation &amp; Issues</h2>
          <p>WhatsApp order enquiries are confirmed only after {siteConfig.brandName} responds and accepts the order. For any delivery issues, please contact us within 48 hours at <a href={siteConfig.phoneHref} className="text-choc-dark underline">{siteConfig.phoneDisplay}</a>.</p>
        </div>
      </section>
    </>
  );
}
