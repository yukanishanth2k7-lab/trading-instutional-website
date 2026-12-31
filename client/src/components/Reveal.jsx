import React, { useEffect, useRef, useState } from 'react';

const callbackMap = new Map();
let sharedObserver = null;
let scrollRaf = 0;
let listenersAttached = false;

function revealIfAboveOrInView(el, rect) {
  const vh = window.innerHeight || document.documentElement.clientHeight || 800;
  // Reveal both elements currently visible AND any elements scrolled past (e.g. pressing End)
  if (rect.top < vh + 80) {
    const cb = callbackMap.get(el);
    if (cb) {
      callbackMap.delete(el);
      if (sharedObserver) sharedObserver.unobserve(el);
      cb();
    }
  }
}

function flushScrollSweep() {
  scrollRaf = 0;
  if (callbackMap.size === 0) return;
  for (const el of Array.from(callbackMap.keys())) {
    revealIfAboveOrInView(el, el.getBoundingClientRect());
  }
}

function scheduleSweep() {
  if (scrollRaf || callbackMap.size === 0) return;
  scrollRaf = window.requestAnimationFrame(flushScrollSweep);
}

function ensureObservers() {
  if (typeof window === 'undefined') return null;
  if (!sharedObserver && typeof IntersectionObserver !== 'undefined') {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 800)) {
            const cb = callbackMap.get(entry.target);
            if (cb) {
              callbackMap.delete(entry.target);
              sharedObserver.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );
  }
  if (!listenersAttached) {
    listenersAttached = true;
    window.addEventListener('scroll', scheduleSweep, { passive: true });
    window.addEventListener('resize', scheduleSweep, { passive: true });
  }
  return sharedObserver;
}

/**
 * Lightweight singleton-observer reveal wrapper.
 * Renders visibly during SSR/prerender and when JS is disabled.
 * Also runs a rAF-throttled scroll sweep so jumping directly to the bottom
 * (e.g. End key or anchor jump) never leaves skipped sections invisible.
 */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  as: Component = 'div',
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVisible(true);
      return undefined;
    }

    const observer = ensureObservers();
    const trigger = () => setIsVisible(true);

    if (el.getBoundingClientRect().top < (window.innerHeight || 800) + 80) {
      trigger();
      return undefined;
    }

    if (!observer) {
      trigger();
      return undefined;
    }

    callbackMap.set(el, trigger);
    observer.observe(el);
    return () => {
      callbackMap.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <Component
      ref={ref}
      className={`reveal ${isVisible ? 'is-visible' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Component>
  );
}
