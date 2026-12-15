import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

// Switch to true to restore the video hero banner
const USE_VIDEO = false;

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Full-Width Edge-to-Edge Hero Banner (square on mobile, 560px tablet, 765px desktop) */}
      <div
        className={
          USE_VIDEO
            ? 'relative w-full md:h-[560px] lg:h-[765px] overflow-hidden'
            : 'relative w-full aspect-square md:aspect-auto md:h-[560px] lg:h-[765px] overflow-hidden'
        }
      >
        {USE_VIDEO ? (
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
        ) : (
          <picture className="block w-full h-full">
            <source media="(min-width: 768px)" srcSet={assetUrl('/images/hero-banner-desktop.jpg')} />
            <source media="(max-width: 767px)" srcSet={assetUrl('/images/hero-banner-mobile.jpg')} />
            <img
              src={assetUrl('/images/hero-banner-mobile.jpg')}
              alt="Homemade cakes, brownies and chocolates from Chockie Ganache"
              loading="eager"
              fetchpriority="high"
              className="w-full h-full object-cover object-center block m-0 p-0 hero-video-fade"
            />
          </picture>
        )}

        {/* Soft dark gradient over the left area on desktop for >= 4.5:1 cream text contrast */}
        {!USE_VIDEO && (
          <div
            className="hidden lg:block pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(31, 18, 13, 0.88) 0%, rgba(31, 18, 13, 0.68) 34%, rgba(31, 18, 13, 0) 50%)'
            }}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Mobile/Tablet: dark band below banner; Desktop (lg+): overlaid on left 40% of banner */}
      <div className="border-t border-choc-gold/25 bg-choc-dark text-choc-cream lg:border-t-0 lg:bg-transparent lg:absolute lg:inset-y-0 lg:left-0 lg:w-[40%] lg:flex lg:items-center lg:z-10 lg:pointer-events-none">
        <div className="lg:pointer-events-auto w-[94%] lg:w-full max-w-[1440px] mx-auto px-2 sm:px-4 lg:pl-10 xl:pl-16 lg:pr-4 pt-8 pb-24 md:py-10 lg:py-0 flex flex-col gap-6 hero-entrance">
          <div className="max-w-2xl lg:max-w-none min-w-0">
            <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.22em] uppercase text-choc-gold-light mb-2 break-words">
              Homemade in Bangalore &middot; Since {siteConfig.establishedYear}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.35rem] xl:text-[2.75rem] font-bold text-choc-cream leading-tight mb-2 break-words">
              Every Bite, A Little Moment of Magic.
            </h1>
            <p className="text-base text-choc-cream/85 leading-relaxed break-words lg:hidden">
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
              className="px-5 sm:px-7 py-3.5 rounded-sm border border-choc-cream/75 bg-choc-dark/35 lg:bg-choc-dark/55 text-choc-cream text-[17px] sm:text-[18px] font-semibold tracking-wider uppercase hover:bg-choc-cream hover:text-choc-dark transition-all duration-200 text-center break-words max-w-full"
            >
              Explore Our Collection
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
