import React from 'react';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';

export default function WhatsAppFloat() {
  const url = buildGeneralWhatsAppUrl();

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 group flex items-center gap-2.5">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="whatsapp-pulse w-13 h-13 sm:w-14 sm:h-14 p-3.5 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
      >
        <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current" aria-hidden="true">
          <path d="M16.04 3C8.86 3 3.04 8.82 3.04 16c0 2.29.6 4.53 1.74 6.5L3 29l6.67-1.75A12.94 12.94 0 0 0 16.04 29c7.18 0 13-5.82 13-13s-5.82-13-13-13zm7.58 18.42c-.32.9-1.85 1.72-2.56 1.83-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.58-6.6-5.84-.19-.26-1.58-2.1-1.58-4.01s1-2.85 1.36-3.24c.36-.39.78-.49 1.04-.49.26 0 .52 0 .75.01.24.01.56-.09.88.67.32.78 1.1 2.69 1.2 2.89.1.2.16.43.03.69-.13.26-.19.43-.39.66-.19.23-.41.52-.58.7-.19.19-.4.4-.17.78.23.39 1.01 1.67 2.17 2.71 1.49 1.33 2.75 1.74 3.14 1.94.39.2.62.17.85-.1.23-.26.98-1.14 1.24-1.53.26-.39.52-.32.88-.19.36.13 2.28 1.07 2.67 1.27.39.19.65.29.75.45.1.16.1.94-.22 1.84z" />
        </svg>
      </a>

      <span className="pointer-events-none hidden sm:inline-block bg-choc-dark text-choc-cream text-xs font-medium px-3 py-1.5 rounded-sm shadow-md border border-choc-gold/30 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
        Chat with us
      </span>
    </div>
  );
}
