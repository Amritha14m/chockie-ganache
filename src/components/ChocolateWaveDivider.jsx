import React from 'react';

export default function ChocolateWaveDivider({ flip = false, darkTop = false }) {
  return (
    <div
      className={`w-full overflow-hidden leading-none select-none ${
        darkTop ? 'bg-choc-cream text-choc-dark' : 'bg-choc-dark text-choc-cream'
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className={`w-full h-8 sm:h-12 block ${flip ? 'rotate-180' : ''}`}
      >
        <path
          fill="currentColor"
          d="M0,16 C240,54 480,0 720,28 C960,56 1200,8 1440,32 L1440,0 L0,0 Z"
        />
      </svg>
    </div>
  );
}
