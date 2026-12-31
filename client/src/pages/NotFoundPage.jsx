import React, { useEffect, useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import AppLink from '../components/AppLink';
import { LEGAL_ROUTES } from '../data/routes';

export default function NotFoundPage({ navigate, missingPath }) {
  // Populate dynamic missing URL after mount so prerendered 404.html hydrates cleanly without mismatches
  const [clientPath, setClientPath] = useState('');

  useEffect(() => {
    if (missingPath && missingPath !== '/404' && missingPath !== '/404.html') {
      setClientPath(missingPath);
    } else if (typeof window !== 'undefined' && window.location.pathname) {
      const p = window.location.pathname;
      if (p !== '/404' && p !== '/404.html') setClientPath(p);
    }
  }, [missingPath]);
  return (
    <div className="relative pt-4 pb-16 sm:pt-24 sm:pb-24 bg-[#07090e] text-[#F5F5F0]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 text-center space-y-6">
        <div className="cyber-badge inline-flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-[#93404A]" aria-hidden="true" />
          <span>HTTP 404 — Page Not Found</span>
        </div>

        <h1 className="font-heading text-4xl sm:text-5xl font-black text-[#F5F5F0] tracking-tight">
          We couldn&rsquo;t find that page
        </h1>

        <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed font-light max-w-xl mx-auto">
          The URL{' '}
          {clientPath ? (
            <code className="font-mono text-xs text-[#82313B] bg-black/5 px-1.5 py-0.5 rounded">
              {clientPath}
            </code>
          ) : (
            'you requested'
          )}{' '}
          does not match a published Qypulse page. Use one of the verified destinations below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <AppLink
            to="/"
            navigate={navigate}
            className="btn-orange-glow min-h-[44px] px-7 py-3 rounded-full font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <span>Return to Home</span>
            <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
          </AppLink>
          <AppLink
            to="/algorithmic-trading-solutions"
            navigate={navigate}
            className="liquid-pill min-h-[44px] inline-flex items-center px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider text-[#F5F5F0] hover:text-[#82313B]"
          >
            MT5 Development
          </AppLink>
          <AppLink
            to="/faq"
            navigate={navigate}
            className="liquid-pill min-h-[44px] inline-flex items-center px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider text-[#F5F5F0] hover:text-[#82313B]"
          >
            FAQs
          </AppLink>
          <AppLink
            to="/contact"
            navigate={navigate}
            className="liquid-pill min-h-[44px] inline-flex items-center px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider text-[#F5F5F0] hover:text-[#82313B]"
          >
            Contact
          </AppLink>
        </div>

        <nav aria-label="Legal & policy pages" className="pt-8 border-t border-white/10">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
            Legal &amp; Disclosures
          </div>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:gap-y-2 text-xs font-mono">
            {LEGAL_ROUTES.map((item) => (
              <li key={item.path}>
                <AppLink
                  to={item.path}
                  navigate={navigate}
                  className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[#A3A3A3] hover:text-[#82313B] hover:underline"
                >
                  {item.navLabel}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
