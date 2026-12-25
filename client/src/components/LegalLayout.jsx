import React from 'react';
import { ArrowLeft } from 'lucide-react';

const LEGAL_ROUTES = [
  { code: '01', refId: 'QP-LEG-01', label: 'Privacy Policy', path: '/privacy-policy' },
  { code: '02', refId: 'QP-LEG-02', label: 'Cookie Policy', path: '/cookie-policy' },
  { code: '03', refId: 'QP-LEG-03', label: 'Terms & Conditions', path: '/terms-and-conditions' },
  { code: '04', refId: 'QP-LEG-04', label: 'Risk Disclosure', path: '/risk-disclosure' },
  { code: '05', refId: 'QP-LEG-05', label: 'Trading Disclaimer', path: '/trading-disclaimer' },
];

export function LegalSection({ index, title, children }) {
  return (
    <section className="py-7 border-t border-slate-900/12 first:border-t-0 first:pt-0 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start">
      <div className="md:col-span-3 flex items-baseline gap-2.5 pt-0.5">
        <span className="font-mono text-xs font-semibold tracking-widest text-[#93404A] tabular-nums">
          § {index}
        </span>
        <span className="hidden md:inline-block h-px flex-1 bg-slate-900/12" />
      </div>
      <div className="md:col-span-9 space-y-3 max-w-[65ch]">
        <h2 className="font-heading text-xl font-semibold text-[#101B35] tracking-tight">
          {title}
        </h2>
        <div className="space-y-3 text-[15px] leading-[1.7] text-[#334155] font-normal">
          {children}
        </div>
      </div>
    </section>
  );
}

export default function LegalLayout({
  navigate,
  currentPath,
  eyebrow,
  title,
  lastUpdated = 'December 25, 2026',
  noticeTitle = 'Draft Governance Notice',
  noticeText,
  children,
}) {
  const activeRoute = LEGAL_ROUTES.find((r) => r.path === currentPath) || LEGAL_ROUTES[0];

  const handleNav = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <div className="legal-editorial relative pt-24 pb-24 bg-[#07090e] text-[#0f172a]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 relative z-10">
        {/* Swiss Top Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-900/15">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#101B35] hover:text-[#93404A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Overview</span>
          </button>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-[#475569]">
            <span>
              Doc Ref: <strong className="text-[#101B35] font-semibold">{activeRoute.refId}</strong>
            </span>
            <span className="text-slate-900/20">|</span>
            <span>
              Updated: <strong className="text-[#101B35] font-semibold">{lastUpdated}</strong>
            </span>
          </div>
        </div>

        {/* Asymmetric Editorial Masthead */}
        <header className="py-8 md:py-10 border-b-2 border-[#101B35] grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8 space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#93404A] font-semibold">
              {eyebrow}
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#101B35] tracking-tight leading-[1.08]">
              {title}
            </h1>
          </div>

          <div className="lg:col-span-4 lg:text-right space-y-1 font-mono text-[11px] text-[#475569]">
            <div className="uppercase tracking-wider text-[#101B35] font-semibold">
              Qypulse Legal &amp; Compliance Archive
            </div>
            <div>Status: Draft — Pending Legal Counsel Review</div>
            <div>Operating Model: Non-Custodial Software</div>
          </div>
        </header>

        {/* Two-Column Asymmetric Swiss Document Layout */}
        <div className="pt-8 lg:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Governance Index + Restrained Notice */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <nav aria-label="Legal & Policy Documents" className="border-t border-slate-900/15">
              <div className="py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#475569] border-b border-slate-900/10">
                Governance Index (01–05)
              </div>
              <ul className="divide-y divide-slate-900/10">
                {LEGAL_ROUTES.map((item) => {
                  const active = currentPath === item.path;
                  return (
                    <li key={item.path}>
                      <button
                        type="button"
                        onClick={() => handleNav(item.path)}
                        className={`w-full text-left py-3 px-3 flex items-center justify-between gap-3 transition-colors cursor-pointer border-l-[3px] ${
                          active
                            ? 'border-l-[#93404A] bg-slate-900/[0.04] text-[#101B35] font-semibold'
                            : 'border-l-transparent text-[#475569] hover:text-[#101B35] hover:bg-slate-900/[0.025]'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm">
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              active ? 'text-[#93404A] font-semibold' : 'text-[#64748b]'
                            }`}
                          >
                            {item.code}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <span className="font-mono text-[10px] text-[#64748b] uppercase">
                          {active ? 'Active' : 'View'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Restrained Navy + Ivory + Burgundy Water-Morphism Governance Callout */}
            <div className="legal-callout-navy rounded-md p-5 space-y-2">
              <div className="legal-burgundy-tag font-mono text-[10px] uppercase tracking-[0.14em] font-semibold">
                {noticeTitle}
              </div>
              <p className="legal-ivory-muted text-xs leading-relaxed">
                {noticeText ||
                  'Bracketed particulars mark placeholder entity details pending formal review and sign-off by qualified legal counsel prior to commercial publication.'}
              </p>
            </div>
          </aside>

          {/* Right Document Body */}
          <article className="lg:col-span-8 min-w-0">
            <div className="border-t border-slate-900/15 pt-7">
              {children}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
