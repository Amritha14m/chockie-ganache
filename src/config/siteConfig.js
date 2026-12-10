/**
 * Central Business Configuration — Chockie Ganache
 * Single source of truth for contact details, map location, API endpoints, and brand settings.
 */
export const siteConfig = {
  brandName: 'Chockie Ganache',
  tagline: 'Chocolates · Cakes · Fudges',
  establishedYear: 2022,
  whatsappNumber: '919035405857', // E.164 format without '+' for wa.me links
  phoneDisplay: '+91-9035405857',
  phoneHref: 'tel:9035405857',
  emailPrimary: 'Info@chockieganache.com',
  emailSecondary: 'chockieganachecg@gmail.com',
  addressLine1: 'Balaji Layout, Tata Nagar Circle,',
  addressLine2: 'Bangalore - 560094',
  // Verified from chockieganache.com/contact/ — update exact lat/lng or Place ID if needed before launch
  map: {
    locationLabel: 'Chockie Ganache, Balaji Layout, Tata Nagar Circle, Bangalore - 560094',
    embedUrl:
      'https://maps.google.com/maps?q=Balaji+Layout,+Tata+Nagar+Circle,+Bangalore+560094&t=&z=15&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Balaji+Layout+Tata+Nagar+Circle+Bangalore+560094'
  },
  api: {
    contactEndpoint: '/api/contact.php',
    newsletterEndpoint: '/api/newsletter.php'
  },
  whatsappDefaultGreeting:
    'Hello Chockie Ganache! I would like to know more about your products.',
  grexotixUrl: 'https://grexotix.com/',
  social: {
    whatsapp: 'https://wa.me/919035405857'
  }
};
