import React, { useEffect, useState } from 'react';
import { ChevronDown, ArrowRight, Link2 } from 'lucide-react';
import AppLink from './AppLink';
import { trackEvent } from '../utils/analytics';

/**
 * Accessible native <details>/<summary> FAQ accordion.
 * - Full question and answer text lives directly in initial HTML (works with JS off).
 * - Keyboard accessible natively via Tab, Enter, and Space.
 * - No nested interactive links inside <summary>.
 * - Deep links (#anchor) automatically open the matching <details> item and scroll cleanly.
 */
export default function FaqAccordion({ items, navigate, pageId = 'faq' }) {
  const [openAnchors, setOpenAnchors] = useState(() => new Set());
  const [copiedAnchor, setCopiedAnchor] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const openFromHash = () => {
      const hash = window.location.hash ? window.location.hash.slice(1) : '';
      if (!hash) return;
      if (items.some((item) => item.anchor === hash)) {
        setOpenAnchors((prev) => {
          const next = new Set(prev);
          next.add(hash);
          return next;
        });
        const el = document.getElementById(hash);
        if (el) {
          el.setAttribute('open', '');
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [items]);

  const handleToggle = (anchor, e) => {
    const isNowOpen = e.currentTarget.open;
    setOpenAnchors((prev) => {
      const next = new Set(prev);
      if (isNowOpen) next.add(anchor);
      else next.delete(anchor);
      return next;
    });
    if (isNowOpen) {
      trackEvent('faq_open', { pageId, faqId: anchor });
    }
  };

  const handleCopyLink = async (item) => {
    const url = `${window.location.origin}${item.ownerPath}#${item.anchor}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedAnchor(item.anchor);
      window.setTimeout(() => setCopiedAnchor(''), 1800);
    } catch {
      window.history.replaceState({}, '', `${item.ownerPath}#${item.anchor}`);
      setCopiedAnchor(item.anchor);
      window.setTimeout(() => setCopiedAnchor(''), 1800);
    }
  };

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openAnchors.has(item.anchor);
        return (
          <details
            key={item.anchor}
            id={item.anchor}
            open={isOpen || undefined}
            onToggle={(e) => handleToggle(item.anchor, e)}
            className="faq-item group glass-card rounded-2xl border border-white/10 scroll-mt-28 print:border-slate-300"
          >
            <summary className="list-none flex items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 cursor-pointer select-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] focus-visible:ring-inset rounded-2xl">
              <span className="font-heading text-base sm:text-lg font-semibold text-[#F5F5F0] leading-snug">
                {item.question}
              </span>
              <ChevronDown
                aria-hidden="true"
                className="w-5 h-5 shrink-0 text-[#93404A] transition-transform duration-200 group-open:rotate-180"
              />
            </summary>

            <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 border-t border-white/10 space-y-4">
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#A3A3A3] max-w-[70ch]">
                {item.answer}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pt-1">
                {item.relatedPath && item.relatedLabel && (
                  <AppLink
                    to={item.relatedPath}
                    navigate={navigate}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 py-2 sm:py-0 text-xs font-mono font-semibold text-[#82313B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] rounded"
                  >
                    <span>{item.relatedLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </AppLink>
                )}

                <button
                  type="button"
                  onClick={() => handleCopyLink(item)}
                  aria-label={`Copy direct link to: ${item.question}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-[11px] font-mono text-slate-400 hover:text-[#82313B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] rounded px-2 py-2 sm:px-1.5 sm:py-0.5 print:hidden"
                >
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copiedAnchor === item.anchor ? 'Link copied' : 'Copy link'}</span>
                </button>
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}
