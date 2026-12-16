import React from 'react';
import { siteConfig } from '../config/siteConfig';

export default function Terms() {
  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-14 text-center border-b-2 border-choc-gold">
        <div className="max-w-3xl mx-auto px-4">
          <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">Policies</span>
          <h1 className="font-display text-4xl font-semibold text-choc-cream">Terms &amp; Delivery Policy</h1>
          <p className="text-xs text-choc-cream/75 mt-2">Last updated: 16 December 2026</p>
        </div>
      </section>

      <section className="py-16 bg-choc-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white border border-choc-rich/15 rounded-lg p-8 sm:p-10 space-y-5 text-sm text-choc-muted leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-choc-dark">1. Pre-orders only</h2>
          <p>
            All products are homemade and made to order. Orders must be placed in advance: delivery or pickup is scheduled from tomorrow onwards, and there are no same-day or walk-in orders.
          </p>
          <p>
            The delivery date is confirmed with you on WhatsApp. Final prices, sizes, custom designs, and delivery charges are confirmed on WhatsApp before your order is accepted.
          </p>

          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">2. Shipping &amp; Delivery</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Orders can be scheduled for delivery or pickup from tomorrow onwards.</li>
            <li>Delivery availability, areas, and any delivery charges are confirmed directly on WhatsApp.</li>
          </ul>

          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">3. Packaging</h2>
          <p>All chocolates are carefully packaged with insulated protection during warmer months to keep them fresh and intact.</p>

          <h2 className="font-display text-xl font-semibold text-choc-dark pt-2">4. Changes, cancellations and refunds</h2>
          <p>
            Changes and cancellations must be requested on WhatsApp as early as possible. Because every order is made to order, whether a change, cancellation, or refund is possible depends on how far preparation has progressed and is confirmed by the shop.
          </p>
          <p>
            If there is a problem with an order, please contact us on WhatsApp (<a href={siteConfig.phoneHref} className="inline-block whitespace-nowrap text-choc-dark underline">{siteConfig.phoneDisplay}</a>) and we will review it.
          </p>
        </div>
      </section>
    </>
  );
}
