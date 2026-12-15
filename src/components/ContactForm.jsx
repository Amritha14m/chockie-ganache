import React, { useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { products } from '../data/products';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';

const ENQUIRY_TYPES = [
  'General Enquiry',
  'Cake Enquiry',
  'Chocolate Enquiry',
  'Brownie Enquiry',
  'Bulk Orders',
  'Corporate Gifting',
  'Custom Orders',
  'Other'
];

export default function ContactForm({ title = 'Send an Enquiry' }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    type: 'General Enquiry',
    productInterest: '',
    message: '',
    website: '' // honeypot
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setStatus({ type: 'error', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    setLoading(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));

      const res = await fetch(siteConfig.api.contactEndpoint, {
        method: 'POST',
        body
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json || json.ok !== true) {
        throw new Error(
          (json && json.message) ||
            'Unable to submit form right now. Please reach us directly on WhatsApp.'
        );
      }

      setStatus({
        type: 'success',
        text: json.message || 'Thank you! Your enquiry has been sent.'
      });
      setForm({
        name: '',
        phone: '',
        email: '',
        type: 'General Enquiry',
        productInterest: '',
        message: '',
        website: ''
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err.message ||
          `Could not reach the server endpoint (${siteConfig.api.contactEndpoint}). You can send your enquiry instantly via WhatsApp.`
      });
    } finally {
      setLoading(false);
    }
  };

  const whatsappDirectUrl = buildGeneralWhatsAppUrl(
    `Hello Chockie Ganache! I have a ${form.type}${
      form.productInterest ? ` regarding ${form.productInterest}` : ''
    }.${form.message ? `\n\n${form.message}` : ''}`
  );

  return (
    <div className="bg-white border border-choc-rich/15 rounded-card p-6 sm:p-8 shadow-sm">
      <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-dark mb-1">
        Contact &amp; Bulk Orders
      </span>
      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-choc-dark mb-2">
        {title}
      </h2>
      <p className="text-xs text-choc-muted mb-6">
        Required fields are marked *. Your contact details are kept private.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <input
          type="text"
          name="website"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Mobile Number *</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 9XXXXXXXXX"
              className="w-full px-3.5 py-2.5 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Enquiry Type *</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            >
              {ENQUIRY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-choc-dark mb-1">Product of Interest</label>
          <select
            value={form.productInterest}
            onChange={(e) => setForm({ ...form, productInterest: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
          >
            <option value="">Select a product (optional)</option>
            {products.map((p) => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-choc-dark mb-1">Message *</label>
          <textarea
            rows="4"
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Share your event date, flavour preferences, quantity, or gifting requirements..."
            className="w-full px-3.5 py-2.5 text-sm rounded border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
          />
        </div>

        {status.text && (
          <div
            role="status"
            className={`text-xs rounded px-3.5 py-2.5 border ${
              status.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {status.text}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-choc-dark text-choc-cream text-xs font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Sending...' : 'Send Enquiry'}
          </button>

          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#25D366] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#20bd5a] transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            Enquire via WhatsApp
          </a>
        </div>
      </form>
    </div>
  );
}
