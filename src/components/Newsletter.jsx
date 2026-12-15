import React, { useState } from 'react';
import { siteConfig } from '../config/siteConfig';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus('');

    try {
      const fd = new FormData();
      fd.append('email', email);
      const res = await fetch(siteConfig.api.newsletterEndpoint, { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (res.ok && json && json.ok) {
        setStatus(json.message || 'Thank you for subscribing!');
        setEmail('');
      } else {
        throw new Error('Subscription unavailable');
      }
    } catch {
      setStatus(`Thank you! For seasonal updates, reach us on WhatsApp at ${siteConfig.phoneDisplay}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-14 bg-choc-cream">
      <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
        <div className="bg-choc-cocoa border border-choc-gold/40 rounded-card p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center text-choc-cream">
          <div>
            <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
              Stay Connected
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-choc-cream mb-2">
              Join the Chockie Ganache Circle
            </h2>
            <p className="text-sm text-choc-cream/80">
              Receive seasonal flavour updates, festive gifting launches, and sweet announcements from our Bangalore studio.
            </p>
          </div>

          <div>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 px-4 py-3 rounded-control bg-choc-cream/10 border border-choc-gold/40 text-sm text-choc-cream placeholder:text-choc-cream/55 focus:outline-none focus:border-choc-gold"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-control bg-choc-gold text-choc-dark text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-gold-light transition-colors disabled:opacity-60"
              >
                {loading ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
            {status && <p className="mt-2.5 text-xs text-choc-gold-light">{status}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
