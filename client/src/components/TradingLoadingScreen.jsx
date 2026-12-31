import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function TradingLoadingScreen({ onFinished }) {
  const [phase, setPhase] = useState('active'); // 'active' | 'exiting' | 'done'
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  // Immediately lock scroll & swap seamlessly over pre-React boot curtain on mount
  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const root = document.documentElement;
    if (window.__qypulseLaunchFailsafe) {
      clearTimeout(window.__qypulseLaunchFailsafe);
      window.__qypulseLaunchFailsafe = null;
    }

    const reduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      root.classList.remove('qypulse-launching', 'qypulse-hero-wait');
      const curtain = document.getElementById('qypulse-boot-curtain');
      if (curtain) curtain.style.display = 'none';
      return undefined;
    }

    window.scrollTo(0, 0);
    root.classList.add('qypulse-launching', 'qypulse-hero-wait');
    document.body.style.overflow = 'hidden';

    // Hide boot curtain only after React paints this z-[9999] layer over it
    const curtain = document.getElementById('qypulse-boot-curtain');
    if (curtain) curtain.style.display = 'none';

    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const root = document.documentElement;

    const unlockAll = () => {
      root.classList.remove('qypulse-launching', 'qypulse-hero-wait', 'qypulse-hero-enter');
      document.body.style.overflow = '';
      const curtain = document.getElementById('qypulse-boot-curtain');
      if (curtain) curtain.style.display = 'none';
    };

    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      unlockAll();
      if (onFinishedRef.current) onFinishedRef.current();
      return undefined;
    }

    const timers = [
      // Hold briefly once the expanding logo lockup completes (~1.38s) before coordinated exit
      setTimeout(() => {
        setPhase('exiting');
      }, 1500),
      // Coordinate hero & navbar reveal as the launch curtain begins lifting
      setTimeout(() => {
        root.classList.remove('qypulse-hero-wait');
        root.classList.add('qypulse-hero-enter');
      }, 1600),
      // Complete exit animation -> unlock scroll, set pointer-events none, unmount
      setTimeout(() => {
        setPhase('done');
        root.classList.remove('qypulse-launching', 'qypulse-hero-wait');
        document.body.style.overflow = '';
        window.scrollTo(0, 0);
        if (onFinishedRef.current) onFinishedRef.current();
      }, 2120),
      // Clean up temporary entrance helper class after hero cascade settles
      setTimeout(() => {
        root.classList.remove('qypulse-hero-enter');
      }, 2750),
    ];

    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  const isExiting = phase === 'exiting' || phase === 'done';
  const isDone = phase === 'done';

  return (
    <div
      aria-hidden="true"
      data-phase={phase}
      style={{ '--logo-text-color': '#0f172a' }}
      className={`fixed inset-0 z-[9999] launch-screen-bg launch-screen-curtain flex flex-col items-center justify-center select-none touch-none ${
        isExiting ? 'launch-screen-curtain--exiting' : ''
      } ${isDone ? 'pointer-events-none' : 'pointer-events-auto'}`}
    >
      <div
        className={`relative z-10 flex flex-col items-center w-full max-w-2xl px-6 text-center launch-stage-content ${
          isExiting ? 'launch-stage-content--exiting' : ''
        }`}
      >
        {/* Centered-to-expanded native brand lockup (GPU-composited) */}
        <div
          className="relative w-full max-w-[520px] overflow-visible"
          style={{ aspectRatio: '890 / 172' }}
        >
          <div className="launch-logo-lockup relative w-full h-full will-change-transform">
            {/* Phase 1: Circuit Q emblem */}
            <div className="launch-logo-emblem-wrap absolute inset-0 will-change-transform">
              <picture className="block w-full h-full">
                <source srcSet="/qypulse-logo-icon.webp" type="image/webp" />
                <img
                  src="/qypulse-logo-icon.png"
                  alt=""
                  width={580}
                  height={112}
                  loading="eager"
                  decoding="async"
                  fetchpriority="high"
                  className="launch-logo-emblem block w-full h-full object-contain pointer-events-none"
                />
              </picture>
            </div>

            {/* Phase 2: Crisp wordmark sliding horizontally out from behind Q emblem */}
            <div className="launch-logo-wordmark-clip absolute inset-0 overflow-hidden pointer-events-none">
              <div className="launch-logo-wordmark-slide relative w-full h-full will-change-transform">
                <span className="qypulse-logo-text absolute inset-0 block w-full h-full pointer-events-none" />
              </div>
            </div>

            {/* Phase 3: Subtle hairline institutional underline sweep */}
            <div className="launch-logo-gleam pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
