import React from 'react';
import { MapPin, Phone, Mail, Navigation } from 'lucide-react';
import ContactForm from '../components/ContactForm';
import { siteConfig } from '../config/siteConfig';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';

export default function Contact() {
  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-12 text-center border-b-2 border-choc-gold">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            Get In Touch
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-choc-cream mb-2">
            Contact Us
          </h1>
          <p className="text-sm text-choc-cream/80 max-w-2xl mx-auto">
            Feel free to get in touch with us for custom cakes, bulk chocolate gifting, or delivery enquiries.
          </p>
        </div>
      </section>

      <section className="py-14 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 space-y-10">
          {/* Two-Column Contact Info + Enquiry Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white border border-choc-rich/15 rounded-md p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-dark mb-1">
                  Visit Our Studio
                </p>
                <h2 className="font-display text-2xl font-semibold text-choc-dark">
                  {siteConfig.brandName} Bangalore
                </h2>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-choc-gold-dark shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-xs uppercase tracking-wider text-choc-gold-dark mb-1">
                    Meet Us In Office
                  </strong>
                  <p className="text-sm text-choc-muted">
                    {siteConfig.addressLine1}<br />
                    {siteConfig.addressLine2}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-choc-gold-dark shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-xs uppercase tracking-wider text-choc-gold-dark mb-1">
                    Contact No &amp; WhatsApp
                  </strong>
                  <a href={siteConfig.phoneHref} className="inline-flex items-center min-h-[44px] whitespace-nowrap text-sm font-semibold text-choc-dark hover:underline">
                    {siteConfig.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-choc-gold-dark shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-xs uppercase tracking-wider text-choc-gold-dark mb-1">
                    Our Email Address
                  </strong>
                  <a href={`mailto:${siteConfig.emailPrimary}`} className="block text-sm text-choc-dark hover:underline">
                    {siteConfig.emailPrimary}
                  </a>
                  <a href={`mailto:${siteConfig.emailSecondary}`} className="block text-sm text-choc-dark hover:underline">
                    {siteConfig.emailSecondary}
                  </a>
                </div>
              </div>

              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center px-6 py-3 rounded-sm bg-choc-gold text-choc-dark text-xs font-semibold uppercase tracking-wider hover:bg-choc-gold-light transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>

            <div className="lg:col-span-7">
              <ContactForm title="Order & Bulk Enquiry Form" />
            </div>
          </div>

          {/* Full-Width Interactive Shop Location Map */}
          <div className="bg-white border border-choc-rich/15 rounded-md overflow-hidden shadow-sm">
            <div className="p-5 sm:p-6 border-b border-choc-rich/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-choc-gold-dark mb-1">
                  Find Us
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-choc-dark">
                  {siteConfig.map.locationLabel}
                </h2>
              </div>
              <a
                href={siteConfig.map.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-choc-dark text-choc-cream text-xs font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
              >
                <Navigation className="w-4 h-4 text-choc-gold-light" />
                Get Directions
              </a>
            </div>

            <div className="w-full h-72 sm:h-96 bg-choc-ivory">
              <iframe
                title="Chockie Ganache Shop Location Map"
                src={siteConfig.map.embedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
