import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function About() {
  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-12 text-center border-b-2 border-choc-gold">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            Our Story
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-choc-cream mb-2">
            About Chockie Ganache
          </h1>
          <p className="text-sm text-choc-cream/80 max-w-2xl mx-auto">
            Homemade chocolates, cakes, brownies, and fudges crafted with care in Bangalore since {siteConfig.establishedYear}.
          </p>
        </div>
      </section>

      <section className="py-14 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="rounded-md overflow-hidden shadow-lg aspect-[4/3]">
            <img
              src={assetUrl('/images/chocolates-fudge.jpg')}
              alt="Homemade Chockie Ganache chocolates and fudge"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-dark mb-2">
              Homemade Craft &middot; Est. {siteConfig.establishedYear}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-choc-dark mb-4">
              Every Chocolate Is Made With Prior Care
            </h2>
            <p className="text-sm sm:text-base text-choc-muted mb-4 leading-relaxed">
              The mass production of Chockie Ganache chocolates began in {siteConfig.establishedYear} in Bangalore. Even as our collections grew to include signature celebration cakes, roasted nut brownies, and chocolate fudges, our core principle remained unchanged: every chocolate is made with prior care and homemade warmth.
            </p>
            <p className="text-sm sm:text-base text-choc-muted mb-7 leading-relaxed">
              Whether you are gifting a box of Cranberry Chocolate or celebrating a milestone with a Dark Chocolate Ganache Cake, we strive to deliver a memorable experience in every bite.
            </p>
            <Link
              to="/chocolates"
              className="inline-block px-7 py-3 rounded-sm bg-choc-dark text-choc-cream text-xs font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
            >
              Explore Our Collection
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14 bg-choc-ivory">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-choc-rich/15 rounded-md p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-choc-gold-dark mb-2">Our Mission</p>
            <h3 className="font-display text-2xl font-semibold text-choc-dark mb-3">Joy Through Ethical Craft</h3>
            <p className="text-sm text-choc-muted leading-relaxed">
              “Our mission is to create high-quality, delicious chocolate that brings joy to people’s lives. We are dedicated to using ethically sourced ingredients, maintaining sustainable practices, and delivering a premium experience with every bite. We strive to spread happiness through the art of chocolate while supporting fair trade and environmental responsibility.”
            </p>
          </div>

          <div className="bg-white border border-choc-rich/15 rounded-md p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-choc-gold-dark mb-2">Our Vision</p>
            <h3 className="font-display text-2xl font-semibold text-choc-dark mb-3">Responsible Indulgence</h3>
            <p className="text-sm text-choc-muted leading-relaxed">
              “Our vision is to become a global leader in sustainable chocolate, known for our innovation, commitment to ethical sourcing, and the premium quality of our products. We aim to inspire chocolate lovers worldwide by making indulgence an experience that is not only pleasurable but also responsible and meaningful.”
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
