import React from 'react';

/**
 * Official Qypulse brand mark (daughter company of Reverie Synaptic Pulse).
 * Keeps the emblem icon untouched while dynamically syncing all wordmark &
 * tagline text colour to the active theme via CSS mask (--logo-text-color).
 */
export default function QypulseLogo({
  className = 'h-11',
  alt = 'Qypulse — Algorithmic Trading Software (A Daughter Company of Reverie Synaptic Pulse)',
}) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={`qypulse-logo-wrap relative inline-block shrink-0 select-none ${className}`}
      style={{ aspectRatio: '890 / 172' }}
    >
      <picture className="block w-full h-full">
        <source srcSet="/qypulse-logo-icon.webp" type="image/webp" />
        <img
          src="/qypulse-logo-icon.png"
          alt=""
          aria-hidden="true"
          width={580}
          height={112}
          className="qypulse-logo-icon block w-full h-full object-contain pointer-events-none"
          loading="eager"
          decoding="async"
          fetchpriority="high"
        />
      </picture>
      <span
        aria-hidden="true"
        className="qypulse-logo-text absolute inset-0 block w-full h-full pointer-events-none"
      />
    </span>
  );
}
