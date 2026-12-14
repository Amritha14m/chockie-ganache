import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function Hero() {
  return (
    <section className="overflow-hidden">
      {/* Full-Width Edge-to-Edge Hero Video (auto on mobile, 560px tablet, 765px desktop) */}
      <div className="w-full md:h-[560px] lg:h-[765px] overflow-hidden">
        <video
          className="w-full max-md:h-auto md:h-full md:object-cover md:object-[center_bottom] block m-0 p-0 hero-video-fade"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={assetUrl('/images/hero-pralines.jpg')}
          aria-label="Chockie Ganache official hero banner video"
        >
          <source src={assetUrl('/videos/chockieganache-hero.mp4')} type="video/mp4" />
        </video>
      </div>

      {/* Dedicated Non-Obstructive Hero Headline & CTA Band */}
      <div className="border-t border-choc-gold/25 bg-choc-dark text-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 pt-8 pb-24 md:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 hero-entrance">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.22em] uppercase text-choc-gold-light mb-2 break-words">
              Homemade in Bangalore &middot; Since {siteConfig.establishedYear}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-bold text-choc-cream leading-tight mb-2 break-words">
              Every Bite, A Little Moment of Magic.
            </h1>
            <p className="text-base text-choc-cream/85 leading-relaxed break-words">
              Discover the irresistible world of Chockie Ganache, where rich chocolate, delightful flavours and beautiful creations come together.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0 max-w-full">
            <Link
              to="/chocolates"
              className="px-5 sm:px-7 py-3.5 rounded-sm bg-choc-gold text-choc-dark text-[17px] sm:text-[18px] font-semibold tracking-wider uppercase hover:bg-choc-gold-light transition-colors duration-300 shadow-lg text-center"
            >
              Explore Chocolates
            </Link>
            <a
              href="#categories"
              className="px-5 sm:px-7 py-3.5 rounded-sm border border-choc-cream/65 text-choc-cream text-[17px] sm:text-[18px] font-semibold tracking-wider uppercase hover:bg-choc-cream hover:text-choc-dark transition-all duration-200 text-center break-words max-w-full"
            >
              Explore Our Collection
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
