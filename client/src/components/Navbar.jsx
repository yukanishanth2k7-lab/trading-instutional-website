import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import QypulseLogo from './QypulseLogo';
import { useGlidingIndicator } from '../utils/useGlidingIndicator';

const LEGAL_ITEMS = [
  { code: '01', label: 'Privacy Policy', path: '/privacy-policy' },
  { code: '02', label: 'Cookie Policy', path: '/cookie-policy' },
  { code: '03', label: 'Terms & Conditions', path: '/terms-and-conditions' },
  { code: '04', label: 'Risk Disclosure', path: '/risk-disclosure' },
  { code: '05', label: 'Trading Disclaimer', path: '/trading-disclaimer' },
];

export default function Navbar({ currentPath, navigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [hoveredNavKey, setHoveredNavKey] = useState(null);
  const legalMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 20;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (legalMenuRef.current && !legalMenuRef.current.contains(e.target)) {
        setLegalOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLegalOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const normalizedPath = (currentPath || '/').toLowerCase().replace(/\/+$/, '') || '/';
  const isLegalActive =
    LEGAL_ITEMS.some((item) => item.path === normalizedPath) ||
    normalizedPath === '/terms-of-service';

  const navItems = [
    { label: 'Algo Trading', path: '/algorithmic-trading-solutions' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact', path: '/contact' },
  ];

  const activeNavTabKey =
    isLegalActive || legalOpen
      ? '__legal__'
      : navItems.find((item) => item.path === normalizedPath)?.path || null;
  const pillTargetKey = hoveredNavKey ?? activeNavTabKey;
  const { containerRef: navTrayRef, setItemRef: setNavItemRef, indicator: navIndicator } =
    useGlidingIndicator(pillTargetKey);

  const handleNav = (path) => {
    navigate(path);
    setMobileOpen(false);
    setLegalOpen(false);
    setHoveredNavKey(null);
    window.scrollTo(0, 0);
  };

  return (
    <nav
      className={`site-navbar fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? 'glass-nav py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo: Qypulse (Daughter Company of Reverie Synaptic Pulse) */}
        <button
          onClick={() => handleNav('/')}
          aria-label="Qypulse Home"
          className="flex items-center gap-2.5 min-h-[44px] sm:min-h-0 text-left group focus:outline-none"
        >
          <QypulseLogo className="h-9 min-[360px]:h-10 sm:h-12" />
        </button>

        {/* Desktop Nav Items: Single Shared Gliding Capsule Bar */}
        <div
          ref={navTrayRef}
          onMouseLeave={() => setHoveredNavKey(null)}
          className="hidden lg:flex items-center gap-1 p-1 rounded-full liquid-tray relative"
        >
          <span
            aria-hidden="true"
            className={`nav-gliding-pill ${
              navIndicator.animate ? 'nav-gliding-pill--animated' : ''
            }`}
            style={{
              width: `${navIndicator.width}px`,
              height: `${navIndicator.height}px`,
              transform: `translate3d(${navIndicator.left}px, ${navIndicator.top}px, 0)`,
              opacity: navIndicator.visible ? 1 : 0,
            }}
          >
            <span
              className={`nav-gliding-pill-surface rounded-full ${
                navIndicator.moveSeq > 0
                  ? navIndicator.moveSeq % 2 === 1
                    ? 'liquid-squish-a'
                    : 'liquid-squish-b'
                  : ''
              }`}
            />
          </span>
          {navItems.slice(0, 2).map((item) => {
            const isSelected = normalizedPath === item.path && !legalOpen;
            const isPillHere = pillTargetKey === item.path;
            return (
              <button
                key={item.path}
                ref={setNavItemRef(item.path)}
                onClick={() => handleNav(item.path)}
                onMouseEnter={() => setHoveredNavKey(item.path)}
                onFocus={() => setHoveredNavKey(item.path)}
                onBlur={() => setHoveredNavKey(null)}
                className={`relative z-[1] px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider transition-colors duration-500 ease-out focus:outline-none ${
                  isPillHere
                    ? 'text-[#0f172a] font-semibold'
                    : isSelected
                    ? 'text-[#82313B] font-semibold'
                    : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Legal & Policies Dropdown */}
          <div
            ref={legalMenuRef}
            className="relative z-[1]"
            onMouseEnter={() => setHoveredNavKey('__legal__')}
          >
            <button
              ref={setNavItemRef('__legal__')}
              type="button"
              onClick={() => setLegalOpen((prev) => !prev)}
              onFocus={() => setHoveredNavKey('__legal__')}
              onBlur={() => setHoveredNavKey(null)}
              aria-expanded={legalOpen}
              aria-haspopup="menu"
              className={`relative px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors duration-500 ease-out focus:outline-none ${
                pillTargetKey === '__legal__'
                  ? 'text-[#0f172a] font-semibold'
                  : isLegalActive || legalOpen
                  ? 'text-[#82313B] font-semibold'
                  : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              <span>Legal</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  legalOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {legalOpen && (
              <div
                role="menu"
                className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-60 rounded-xl bg-[#f8fafc]/95 backdrop-blur-md border border-slate-900/12 shadow-[inset_0_1.5px_4px_rgba(15,23,42,0.06),0_10px_28px_-12px_rgba(15,23,42,0.18)] p-1.5 z-50"
              >
                <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.14em] text-[#64748b] border-b border-slate-900/10 mb-1">
                  Legal &amp; Policies
                </div>
                {LEGAL_ITEMS.map((item) => {
                  const active = normalizedPath === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      role="menuitem"
                      onClick={() => handleNav(item.path)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'bg-slate-900/[0.06] text-[#82313B] font-semibold border-l-2 border-l-[#93404A]'
                          : 'text-[#334155] hover:bg-slate-900/[0.04] hover:text-[#101B35]'
                      }`}
                    >
                      <span className="text-[10px] text-[#93404A] tabular-nums">{item.code}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {navItems.slice(2).map((item) => {
            const isSelected = normalizedPath === item.path && !legalOpen;
            const isPillHere = pillTargetKey === item.path;
            return (
              <button
                key={item.path}
                ref={setNavItemRef(item.path)}
                onClick={() => handleNav(item.path)}
                onMouseEnter={() => setHoveredNavKey(item.path)}
                onFocus={() => setHoveredNavKey(item.path)}
                onBlur={() => setHoveredNavKey(null)}
                className={`relative z-[1] px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider transition-colors duration-500 ease-out focus:outline-none ${
                  isPillHere
                    ? 'text-[#0f172a] font-semibold'
                    : isSelected
                    ? 'text-[#82313B] font-semibold'
                    : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: CTA + Mobile Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => handleNav('/contact')}
            className="hidden md:flex group btn-orange-glow px-5 py-2.5 rounded-full font-mono text-xs font-bold uppercase tracking-widest items-center gap-2"
          >
            <span>Initiate Protocol</span>
            <ArrowUpRight className="w-4 h-4 text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full liquid-pill text-[#A3A3A3] hover:text-[#F5F5F0] focus:outline-none"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden glass-nav rounded-b-2xl px-4 pt-3 pb-6 space-y-1.5 max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className="inset-nav-tab flex items-center w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl text-sm font-mono uppercase text-[#A3A3A3] hover:text-[#82313B] hover:bg-white/25 hover:shadow-[inset_0_1.5px_4px_rgba(15,23,42,0.07)]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 mt-2 border-t border-slate-900/10 space-y-1">
            <div className="px-4 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-[#64748b]">
              Legal &amp; Policies
            </div>
            {LEGAL_ITEMS.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className="inset-nav-tab flex items-center w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl text-xs font-mono text-[#475569] hover:text-[#82313B] hover:bg-white/25"
              >
                {item.code} — {item.label}
              </button>
            ))}
          </div>
          <div className="pt-3">
            <button
              onClick={() => handleNav('/contact')}
              className="w-full min-h-[44px] flex items-center justify-center btn-orange-glow py-3 rounded-full font-mono text-xs font-bold uppercase tracking-widest text-center"
            >
              Initiate Protocol
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
