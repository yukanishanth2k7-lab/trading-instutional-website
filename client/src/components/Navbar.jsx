import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import RSPLogo from './RSPLogo';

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
    { label: 'Contact', path: '/contact' },
  ];

  const handleNav = (path) => {
    navigate(path);
    setMobileOpen(false);
    setLegalOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? 'glass-nav py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo: Qypulse (Daughter Company of Reverie Synaptic Pulse) */}
        <button
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
        >
          <RSPLogo className="h-10 sm:h-12" />
        </button>

        {/* Desktop Nav Items: iOS-inspired Liquid Glass Capsule Bar */}
        <div className="hidden lg:flex items-center gap-1 p-1 rounded-full liquid-tray relative">
          {navItems.slice(0, 1).map((item) => {
            const isActive = normalizedPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`inset-nav-tab relative px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider ${
                  isActive
                    ? 'text-[#82313B] font-semibold bg-white/30 border border-white/40 shadow-[inset_0_2px_5px_rgba(15,23,42,0.11),inset_0_-1px_0_rgba(255,255,255,0.82)]'
                    : 'text-slate-300/80 hover:text-white hover:bg-white/20 hover:shadow-[inset_0_1.5px_4px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(255,255,255,0.55)] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Legal & Policies Dropdown */}
          <div ref={legalMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLegalOpen((prev) => !prev)}
              aria-expanded={legalOpen}
              aria-haspopup="menu"
              className={`inset-nav-tab relative px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 ${
                isLegalActive || legalOpen
                  ? 'text-[#82313B] font-semibold bg-white/30 border border-white/40 shadow-[inset_0_2px_5px_rgba(15,23,42,0.11),inset_0_-1px_0_rgba(255,255,255,0.82)]'
                  : 'text-slate-300/80 hover:text-white hover:bg-white/20 hover:shadow-[inset_0_1.5px_4px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(255,255,255,0.55)] border border-transparent'
              }`}
            >
              <span>Legal</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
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

          {navItems.slice(1).map((item) => {
            const isActive = normalizedPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`inset-nav-tab relative px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider ${
                  isActive
                    ? 'text-[#82313B] font-semibold bg-white/30 border border-white/40 shadow-[inset_0_2px_5px_rgba(15,23,42,0.11),inset_0_-1px_0_rgba(255,255,255,0.82)]'
                    : 'text-slate-300/80 hover:text-white hover:bg-white/20 hover:shadow-[inset_0_1.5px_4px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(255,255,255,0.55)] border border-transparent'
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
            className="lg:hidden p-2 rounded-full liquid-pill text-[#A3A3A3] hover:text-[#F5F5F0] focus:outline-none"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden glass-nav rounded-b-2xl px-4 pt-3 pb-6 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className="inset-nav-tab block w-full text-left px-4 py-2.5 rounded-xl text-sm font-mono uppercase text-[#A3A3A3] hover:text-[#82313B] hover:bg-white/25 hover:shadow-[inset_0_1.5px_4px_rgba(15,23,42,0.07)]"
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
                className="inset-nav-tab block w-full text-left px-4 py-2 rounded-xl text-xs font-mono text-[#475569] hover:text-[#82313B] hover:bg-white/25"
              >
                {item.code} — {item.label}
              </button>
            ))}
          </div>
          <div className="pt-3">
            <button
              onClick={() => handleNav('/contact')}
              className="w-full btn-orange-glow py-3 rounded-full font-mono text-xs font-bold uppercase tracking-widest text-center"
            >
              Initiate Protocol
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
