import { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Measures the active tab element inside a segmented container and tracks its
 * coordinates (relative to the container's padding box) plus a move counter
 * for GPU-composited low-velocity gliding and liquid-squish keyframes.
 */
export function useGlidingIndicator(activeKey) {
  const containerRef = useRef(null);
  const itemRefs = useRef(new Map());
  const hasMeasuredRef = useRef(false);
  const lastKeyRef = useRef(null);
  const moveSeqRef = useRef(0);

  const [indicator, setIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
    animate: false,
    moveSeq: 0,
  });

  const setItemRef = useCallback(
    (key) => (el) => {
      if (el) {
        itemRefs.current.set(key, el);
      } else {
        itemRefs.current.delete(key);
      }
    },
    []
  );

  const measure = useCallback(() => {
    const container = containerRef.current;
    const activeEl = activeKey != null ? itemRefs.current.get(activeKey) : null;
    if (!container || !activeEl) {
      hasMeasuredRef.current = false;
      lastKeyRef.current = null;
      setIndicator((prev) =>
        prev.visible ? { ...prev, visible: false, animate: true } : prev
      );
      return;
    }

    const cRect = container.getBoundingClientRect();
    const tRect = activeEl.getBoundingClientRect();
    if (tRect.width === 0 || tRect.height === 0) return;

    const nextLeft = Math.round((tRect.left - cRect.left - container.clientLeft) * 100) / 100;
    const nextTop = Math.round((tRect.top - cRect.top - container.clientTop) * 100) / 100;
    const nextWidth = Math.round(tRect.width * 100) / 100;
    const nextHeight = Math.round(tRect.height * 100) / 100;

    const shouldAnimate = hasMeasuredRef.current;
    if (shouldAnimate && lastKeyRef.current !== activeKey) {
      moveSeqRef.current += 1;
    }
    hasMeasuredRef.current = true;
    lastKeyRef.current = activeKey;

    setIndicator({
      left: nextLeft,
      top: nextTop,
      width: nextWidth,
      height: nextHeight,
      visible: true,
      animate: shouldAnimate,
      moveSeq: moveSeqRef.current,
    });
  }, [activeKey]);

  useIsomorphicLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;

    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(container);
    const activeEl = activeKey != null ? itemRefs.current.get(activeKey) : null;
    if (activeEl) ro.observe(activeEl);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [activeKey, measure]);

  return { containerRef, setItemRef, indicator };
}
