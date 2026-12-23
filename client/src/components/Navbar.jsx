import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import RSPLogo from './RSPLogo';

export default function Navbar({ currentPath, navigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 20;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Algo Trading', path: '/algorithmic-trading-solutions' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNav = (path) => {
    navigate(path);
    setMobileOpen(false);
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
        <div className="hidden lg:flex items-center gap-1 p-1 rounded-full liquid-tray">
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`relative px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'text-[#FF9D42] font-semibold bg-white/[0.08] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'text-slate-300/80 hover:text-white hover:bg-white/[0.05] border border-transparent'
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
              className="block w-full text-left px-4 py-2.5 rounded-xl text-sm font-mono uppercase text-[#A3A3A3] hover:text-[#FF9D42] hover:bg-white/[0.06] transition-colors"
            >
              {item.label}
            </button>
          ))}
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
