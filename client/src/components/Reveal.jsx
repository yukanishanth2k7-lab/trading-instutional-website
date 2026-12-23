import React, { useEffect, useRef, useState } from 'react';

const callbackMap = new WeakMap();
let sharedObserver = null;

function getSharedObserver() {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') {
    return sharedObserver;
  }
  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const cb = callbackMap.get(entry.target);
          if (cb) {
            cb();
            callbackMap.delete(entry.target);
          }
          sharedObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );
  return sharedObserver;
}

/**
 * Lightweight singleton-observer reveal wrapper for smooth, single-pass
 * institutional scroll transitions (opacity + subtle translateY).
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
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVisible(true);
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      setIsVisible(true);
      return;
    }

    callbackMap.set(el, () => setIsVisible(true));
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
