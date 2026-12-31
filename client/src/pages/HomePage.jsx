import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowRight,
  Zap,
  Cpu,
  Network,
  ShieldCheck,
  Layers,
  ChevronRight,
  CheckCircle2,
  Terminal,
  Send
} from 'lucide-react';
import LiveTradingGraph from '../components/LiveTradingGraph';
import LaunchCountdown from '../components/LaunchCountdown';
import Reveal from '../components/Reveal';
import { useGlidingIndicator } from '../utils/useGlidingIndicator';

const InteractiveQuantCore = lazy(() => import('../components/InteractiveQuantCore'));

function HeroAmbientFallback() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full relative overflow-hidden"
      style={{
        background:
          'radial-gradient(64% 58% at 74% 48%, rgba(15, 118, 110, 0.13) 0%, rgba(147, 64, 74, 0.06) 46%, rgba(242, 244, 248, 0.98) 100%)',
      }}
    >
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(30, 41, 59, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 41, 59, 0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        className="hidden sm:block absolute inset-0 w-full h-full opacity-55"
      >
        <defs>
          <linearGradient id="qp-fallback-curve" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(15, 118, 110, 0)" />
            <stop offset="45%" stopColor="rgba(15, 118, 110, 0.35)" />
            <stop offset="100%" stopColor="rgba(147, 64, 74, 0.42)" />
          </linearGradient>
        </defs>
        <path
          d="M0 540 C220 510, 340 430, 520 420 C690 410, 770 290, 960 250 C1070 226, 1140 190, 1200 170"
          fill="none"
          stroke="url(#qp-fallback-curve)"
          strokeWidth="2"
        />
        <path
          d="M0 590 C240 570, 400 500, 620 480 C820 462, 950 365, 1200 310"
          fill="none"
          stroke="rgba(30, 41, 59, 0.10)"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
      </svg>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f2f4f8]/95 via-[#f2f4f8]/75 to-transparent sm:from-[#f8fafc]/90 sm:via-[#f8fafc]/52 sm:to-transparent"
      />
    </div>
  );
}

let cachedSoftwareGpu = null;
function isSoftwareOrWeakGpu() {
  if (cachedSoftwareGpu !== null) return cachedSoftwareGpu;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) {
      cachedSoftwareGpu = true;
      return true;
    }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || ''
    );
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    cachedSoftwareGpu = /swiftshader|llvmpipe|software|subzero|basic render|warp|offscreen/i.test(
      rendererStr
    );
    return cachedSoftwareGpu;
  } catch {
    cachedSoftwareGpu = true;
    return true;
  }
}

function shouldSkipHeavyWebGL() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  const nav = window.navigator;
  if (nav?.connection?.saveData) return true;
  if (nav?.connection?.effectiveType === '2g' || nav?.connection?.effectiveType === 'slow-2g') {
    return true;
  }
  if (typeof nav?.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  if (typeof nav?.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) return true;
  if (isSoftwareOrWeakGpu()) return true;
  return false;
}

export default function HomePage({ navigate }) {
  // Defer heavy WebGL scene cleanly past initial paint; keep lightweight architectural backdrop on low-spec/software-GPU/reduced-motion devices
  const [mountQuantCore, setMountQuantCore] = useState(false);
  const [webglFallbackLocked, setWebglFallbackLocked] = useState(false);

  useEffect(() => {
    if (webglFallbackLocked || shouldSkipHeavyWebGL()) return undefined;
    let cancelled = false;
    let idleId = null;
    let timerId = null;
    let safetyId = null;
    let observer = null;

    const scheduleIdleMount = () => {
      if (cancelled) return;
      const trigger = () => {
        if (!cancelled) setMountQuantCore(true);
      };
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(trigger, { timeout: 300 });
      } else {
        timerId = window.setTimeout(trigger, 60);
      }
    };

    if (document.documentElement.classList.contains('qypulse-launching')) {
      observer = new MutationObserver(() => {
        if (!document.documentElement.classList.contains('qypulse-launching')) {
          if (observer) observer.disconnect();
          if (safetyId !== null) window.clearTimeout(safetyId);
          scheduleIdleMount();
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      safetyId = window.setTimeout(() => {
        if (observer) observer.disconnect();
        scheduleIdleMount();
      }, 2400);
    } else {
      scheduleIdleMount();
    }

    return () => {
      cancelled = true;
      if (observer) observer.disconnect();
      if (safetyId !== null) window.clearTimeout(safetyId);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [webglFallbackLocked]);

  // Strategy Simulator State (Section 3)
  const [capital, setCapital] = useState(50000);
  const [riskTier, setRiskTier] = useState('balanced'); // conservative, balanced, aggressive
  const { containerRef: riskTrayRef, setItemRef: setRiskItemRef, indicator: riskIndicator } =
    useGlidingIndicator(riskTier);

  // Risk profile calculations
  const riskConfigs = {
    conservative: { name: 'Conservative Multi-Asset', sharpe: '2.14', drawdown: '6.2%', mult: 0.42, winRate: '74.2%' },
    balanced: { name: 'Balanced Volatility Target', sharpe: '2.48', drawdown: '9.8%', mult: 0.65, winRate: '71.5%' },
    aggressive: { name: 'High-Alpha Dynamic Momentum', sharpe: '2.85', drawdown: '14.5%', mult: 0.94, winRate: '68.9%' }
  };
  const activeRisk = riskConfigs[riskTier];
  const projectedAnnual = Math.round(capital * activeRisk.mult);
  const projectedMonthly = Math.round(projectedAnnual / 12);

  const handleNav = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <div className="relative bg-[#050505] text-[#F5F5F0] overflow-x-clip">
      
      {/* ========================================================================= */}
      {/* SECTION 1: THE LIVING INTELLIGENCE UNIVERSE (FULL-BLEED 3D ENVIRONMENT)   */}
      {/* ========================================================================= */}
      <section className="relative min-h-0 sm:min-h-[720px] lg:min-h-[720px] flex items-center pt-3 pb-12 sm:pt-28 sm:pb-16 lg:pt-44 lg:pb-10 bg-[#07090e] overflow-hidden">
        {/* Expansive Full-Bleed 3D WebGL Environment (lazy + idle-deferred, static fallback on low-spec/software-GPU/reduced-motion) */}
        <div className="hero-canvas-reveal absolute inset-0 z-0">
          {mountQuantCore && !webglFallbackLocked ? (
            <Suspense fallback={<HeroAmbientFallback />}>
              <InteractiveQuantCore
                onFallback={() => {
                  setWebglFallbackLocked(true);
                  setMountQuantCore(false);
                }}
              />
            </Suspense>
          ) : (
            <HeroAmbientFallback />
          )}
        </div>

        {/* Subtle refractive top edge highlight */}
        <div className="absolute top-0 inset-x-0 h-px pointer-events-none z-10 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Upper-Right Launch Countdown Overlay (stays clear of 3D visualization & preserves left hero column) */}
        <div className="hidden lg:block absolute top-4 inset-x-0 z-20 pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-end animate-hero-enter" style={{ animationDelay: '140ms' }}>
            <LaunchCountdown />
          </div>
        </div>

        {/* Foreground Hero Typography (pointer-events-none wrapper lets open space interact directly with 3D scene) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 pointer-events-none">
          <div className="text-left flex flex-col items-start">
            {/* Master Headline */}
            <h1 className="hero-anton-heading pointer-events-auto select-text animate-hero-enter text-[1.9rem] min-[360px]:text-4xl sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem] font-black font-heading tracking-tight text-[#F8FAFC] leading-[1.08] max-w-full lg:max-w-[780px]" style={{ animationDelay: '90ms' }}>
              Quantitative Intelligence <br />
              <span className="text-gradient-orange">
                Engineered for Institutional Scale
              </span>
            </h1>

            {/* Restrained Subtitle */}
            <p className="pointer-events-auto select-text animate-hero-enter mt-2 sm:mt-2.5 max-w-lg text-[13.5px] sm:text-base text-slate-300 leading-snug sm:leading-relaxed font-light" style={{ animationDelay: '160ms' }}>
              Qypulse — the daughter company of Reverie Synaptic Pulse (RSP) — builds institutional algorithmic trading software, AI automation systems, and custom software that help traders and SMBs across India operate faster, reduce manual work, and scale with confidence.
            </p>

            {/* Action CTAs */}
            <div className="pointer-events-auto animate-hero-enter max-w-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3.5 mt-3.5 sm:mt-5 w-full sm:w-auto" style={{ animationDelay: '220ms' }}>
              <button
                onClick={() => handleNav('/contact')}
                className="group btn-orange-glow min-h-[44px] px-8 py-3 sm:py-3.5 rounded-full font-mono font-bold text-xs tracking-widest uppercase flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>Initiate Protocol</span>
                <ArrowRight className="w-4 h-4 text-white transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => handleNav('/algorithmic-trading-solutions')}
                className="group min-h-[44px] px-7 py-3 sm:py-3.5 rounded-full liquid-pill text-[#F8FAFC] hover:text-[#82313B] font-mono text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Explore Algo Models</span>
                <ChevronRight className="w-4 h-4 text-[#93404A] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Institutional Telemetry Row */}
            <div className="pointer-events-auto max-w-lg grid grid-cols-3 gap-2 sm:gap-3 mt-3.5 sm:mt-5 w-full">
              <div className="animate-hero-enter glass-card min-w-0 p-2 min-[360px]:p-3 sm:p-3.5 rounded-2xl text-left hover:border-[#93404A]/45" style={{ animationDelay: '280ms' }}>
                <div className="text-[8.5px] min-[360px]:text-[9px] font-mono text-slate-400 uppercase tracking-tight min-[360px]:tracking-widest whitespace-nowrap">Platform</div>
                <div className="text-[15px] min-[360px]:text-lg sm:text-xl font-black font-heading text-[#93404A] mt-0.5 whitespace-nowrap">MT5</div>
                <div className="text-[8px] min-[360px]:text-[9px] font-mono text-[#82313B] mt-0.5 whitespace-nowrap">Expert Advisors</div>
              </div>
              <div className="animate-hero-enter glass-card min-w-0 p-2 min-[360px]:p-3 sm:p-3.5 rounded-2xl text-left hover:border-[#93404A]/45" style={{ animationDelay: '340ms' }}>
                <div className="text-[8.5px] min-[360px]:text-[9px] font-mono text-slate-400 uppercase tracking-tight min-[360px]:tracking-widest whitespace-nowrap">Custody</div>
                <div className="text-[15px] min-[360px]:text-lg sm:text-xl font-black font-heading text-[#93404A] mt-0.5 whitespace-nowrap">100%</div>
                <div className="text-[8px] min-[360px]:text-[9px] font-mono text-[#82313B] mt-0.5 tracking-tight sm:tracking-normal whitespace-nowrap">Non-Custodial</div>
              </div>
              <div className="animate-hero-enter glass-card min-w-0 p-2 min-[360px]:p-3 sm:p-3.5 rounded-2xl text-left hover:border-[#93404A]/45" style={{ animationDelay: '400ms' }}>
                <div className="text-[8.5px] min-[360px]:text-[9px] font-mono text-slate-400 uppercase tracking-tight min-[360px]:tracking-widest whitespace-nowrap">Development</div>
                <div className="text-[15px] min-[360px]:text-lg sm:text-xl font-black font-heading text-[#93404A] mt-0.5 whitespace-nowrap">MQL5</div>
                <div className="text-[8px] min-[360px]:text-[9px] font-mono text-[#82313B] mt-0.5 tracking-tight sm:tracking-normal whitespace-nowrap">Custom Rules</div>
              </div>
            </div>
          </div>

          <div className="lg:hidden mt-3.5 sm:mt-8 animate-hero-enter" style={{ animationDelay: '200ms' }}>
            <LaunchCountdown />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* LIVE TRADING GRAPH SERVER STATION (EVERY TRADING OPTION) */}
      {/* ========================================================================= */}
      <LiveTradingGraph navigate={handleNav} />

      {/* ========================================================================= */}
      {/* SECTION 2: INTRODUCTION SECTION WITH CONTEXTUAL DISCIPLINE PILLARS */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-24 border-t border-white/[0.08] bg-[#090b10] relative z-10 cv-auto" style={{ contain: 'layout style' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Reveal className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="cyber-badge">SYSTEM INTEGRITY PROTOCOLS</span>
            <h2 className="text-3xl sm:text-5xl font-black font-heading text-[#F8FAFC]">
              Four Pillars of <span className="text-gradient-orange">Algorithmic Discipline</span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed font-light">
              We eliminate emotional subjectivity and architectural opacity. Every line of code exists to preserve capital and extract statistical edge.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Pillar 1: Capital Preservation (Emerald) */}
            <Reveal delay={0} className="glass-card p-7 rounded-3xl relative overflow-hidden group hover:border-emerald-500/40">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-2 font-heading">Capital Preservation First</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">
                Hard equity stops, volatility-adjusted position sizing, and maximum daily drawdown cutoff rules strictly enforced at the engine level.
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 text-[10px] font-mono text-emerald-400">
                // ZERO DEVIATION TOLERANCE
              </div>
            </Reveal>

            {/* Pillar 2: Latency & Speed (Cyan) */}
            <Reveal delay={70} className="glass-card p-7 rounded-3xl relative overflow-hidden group hover:border-cyan-500/40">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400 mb-5">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-2 font-heading">Sub-12ms Latency</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">
                Direct broker API gateways, VPS proximity routing in London and New York, ensuring zero slippage on volatility breakout entries.
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 text-[10px] font-mono text-cyan-400">
                // PROXIMITY LIQUIDITY BRIDGE
              </div>
            </Reveal>

            {/* Pillar 3: Non-Custodial Integrity (Amber/Gold) */}
            <Reveal delay={140} className="glass-card p-7 rounded-3xl relative overflow-hidden group hover:border-amber-500/40">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 mb-5">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-2 font-heading">Transparent Architecture</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">
                100% non-custodial software execution. Capital stays in your tier-1 brokerage. You retain full audit logs and credential ownership.
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 text-[10px] font-mono text-amber-400">
                // ZERO CAPITAL HANDOVER
              </div>
            </Reveal>

            {/* Pillar 4: Scalable Ecosystem (Milk Burgundy) */}
            <Reveal delay={210} className="glass-card p-7 rounded-3xl relative overflow-hidden group hover:border-[#93404A]/40">
              <div className="w-12 h-12 rounded-2xl bg-[#93404A]/[0.12] border border-[#93404A]/30 flex items-center justify-center text-[#93404A] mb-5">
                <Network className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-2 font-heading">Scalable Ecosystem</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">
                From algorithmic trading automation to enterprise internal software and high-ticket customer acquisition pipelines under one vision.
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 text-[10px] font-mono text-[#82313B]">
                // MULTI-DISCIPLINARY SCALE
              </div>
            </Reveal>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: INTERACTIVE FEATURE SECTION (SIMULATOR + ROI MODELER) */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-24 border-t border-white/[0.08] bg-[#07090e] relative z-10 cv-auto" style={{ contain: 'layout style' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Reveal className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="cyber-badge-emerald">INTERACTIVE COMPUTATIONAL MODELS</span>
            <h2 className="text-3xl sm:text-5xl font-black font-heading text-[#F8FAFC]">
              Dynamic <span className="text-gradient-orange">Performance Simulators</span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed font-light">
              Explore quantitative return envelopes across capital allocations and risk tiers in real time.
            </p>
          </Reveal>

          <Reveal delay={80} className="max-w-3xl mx-auto">
            
            {/* Feature 1: Strategy Performance Simulator (Context: Financial Returns / Emerald & Amber) */}
            <div className="glass-card p-5 sm:p-10 rounded-3xl border border-white/10 hover:border-emerald-500/30">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">MODEL 01 // QUANTITATIVE ENVELOPE</span>
                  <h3 className="text-2xl font-bold text-[#F8FAFC] font-heading mt-0.5">Strategy Yield Calculator</h3>
                </div>
                <div ref={riskTrayRef} className="relative w-full sm:w-auto grid grid-cols-3 sm:inline-flex gap-1 p-1 rounded-full liquid-tray">
                  <span
                    aria-hidden="true"
                    className={`gliding-tab-indicator ${
                      riskIndicator.animate ? 'gliding-tab-indicator--animated' : ''
                    }`}
                    style={{
                      width: `${riskIndicator.width}px`,
                      height: `${riskIndicator.height}px`,
                      transform: `translate3d(${riskIndicator.left}px, ${riskIndicator.top}px, 0)`,
                      opacity: riskIndicator.visible ? 1 : 0,
                    }}
                  >
                    <span
                      className={`block w-full h-full rounded-full bg-[#93404A] inset-pill-active ${
                        riskIndicator.moveSeq > 0
                          ? riskIndicator.moveSeq % 2 === 1
                            ? 'liquid-squish-a'
                            : 'liquid-squish-b'
                          : ''
                      }`}
                    />
                  </span>
                  {['conservative', 'balanced', 'aggressive'].map((tier) => (
                    <button
                      key={tier}
                      ref={setRiskItemRef(tier)}
                      onClick={() => setRiskTier(tier)}
                      className={`inset-nav-tab liquid-toggle-btn relative z-[1] min-h-[44px] sm:min-h-0 flex items-center justify-center px-1.5 min-[360px]:px-2 sm:px-3.5 py-2 sm:py-1.5 rounded-full text-[9.5px] min-[360px]:text-[10px] sm:text-xs font-mono uppercase whitespace-nowrap cursor-pointer ${
                        riskTier === tier
                          ? 'text-white theme-keep-white font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                    <label htmlFor="home-capital-input" className="text-xs font-mono text-slate-400 uppercase tracking-wider">Capital Allocation</label>
                    {/* Custom integer input box */}
                    <div className="inset-field flex items-center gap-1.5 min-h-[44px] sm:min-h-0 rounded-lg px-2.5 py-0 sm:py-1 border">
                      <span className="text-xs font-mono text-[#82313B] font-bold">$</span>
                      <input
                        id="home-capital-input"
                        type="number"
                        min="1000"
                        step="1000"
                        value={capital || ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                          setCapital(isNaN(val) ? 0 : Math.max(0, val));
                        }}
                        placeholder="Custom value"
                        className="w-28 min-h-[42px] sm:min-h-0 py-1.5 sm:py-0 bg-transparent text-right font-mono font-bold text-base sm:text-sm text-[#F8FAFC] focus:outline-none"
                      />
                      <span className="text-[10px] font-mono text-slate-500">USD</span>
                    </div>
                  </div>

                  <input
                    id="home-capital-range"
                    aria-label="Capital allocation slider"
                    type="range"
                    min="10000"
                    max="500000"
                    step="5000"
                    value={Math.min(500000, Math.max(10000, capital || 10000))}
                    onChange={(e) => setCapital(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#93404A]"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                    <span>$10k</span>
                    <span>$175k</span>
                    <span>$340k</span>
                    <span>$500k+</span>
                  </div>

                  {/* Preset and custom choice buttons */}
                  <div className="mt-3 sm:mt-2.5 flex flex-col sm:flex-row sm:items-center gap-1.5">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider sm:mr-1">Presets:</span>
                    <div className="grid grid-cols-5 sm:flex sm:flex-wrap gap-1.5">
                      {[25000, 50000, 100000, 250000, 500000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setCapital(preset)}
                          className={`inset-nav-tab min-h-[44px] sm:min-h-0 flex items-center justify-center px-1 sm:px-2.5 py-2 sm:py-1 rounded-md text-[10px] font-mono cursor-pointer whitespace-nowrap ${
                            capital === preset
                              ? 'bg-[#93404A]/20 text-[#82313B] border border-[#93404A]/40 font-bold shadow-[inset_0_1.5px_4px_rgba(147,64,74,0.16),inset_0_-1px_0_rgba(255,255,255,0.7)]'
                              : 'bg-white/15 text-slate-400 hover:text-white hover:bg-white/30 border border-black/10 shadow-[inset_0_1.5px_3px_rgba(15,23,42,0.07),inset_0_-1px_0_rgba(255,255,255,0.65)]'
                          }`}
                        >
                          ${preset >= 1000 ? `${preset / 1000}k` : preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="inset-subcard p-4 rounded-2xl border border-emerald-500/25">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Projected Annual</div>
                    <div className="text-2xl font-black font-heading text-emerald-400 mt-1">${projectedAnnual.toLocaleString()}</div>
                    <div className="text-[10px] font-mono text-emerald-300 mt-0.5">+{(activeRisk.mult * 100).toFixed(1)}% Est.</div>
                  </div>
                  <div className="inset-subcard p-4 rounded-2xl border border-amber-500/25">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Monthly Run-Rate</div>
                    <div className="text-2xl font-black font-heading text-amber-400 mt-1">${projectedMonthly.toLocaleString()}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">Sharpe {activeRisk.sharpe}</div>
                  </div>
                </div>

                <button
                  onClick={() => handleNav('/algorithmic-trading-solutions')}
                  className="w-full py-3.5 rounded-xl btn-orange-glow font-mono font-bold text-xs uppercase tracking-widest text-center cursor-pointer"
                >
                  Configure Algo Deployment
                </button>
              </div>
            </div>

          </Reveal>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: FINAL CINEMATIC CTA SECTION */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-28 border-t border-white/[0.08] bg-gradient-to-b from-[#090b10] to-[#07090e] relative z-10 text-center cv-auto" style={{ contain: 'layout style' }}>
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="cyber-badge">
            <Terminal className="w-4 h-4 text-[#93404A]" />
            <span>// INITIATE ARCHITECTURE HANDSHAKE</span>
          </div>

          <h2 className="text-3xl sm:text-6xl font-black font-heading text-[#F5F5F0] tracking-tight leading-tight">
            Ready to Deploy <br />
            <span className="text-gradient-orange">Institutional-Grade Systems?</span>
          </h2>

          <p className="text-base sm:text-lg text-[#A3A3A3] max-w-2xl mx-auto font-light leading-relaxed">
            Whether deploying automated algorithmic trading engines, hardening enterprise infrastructure, or launching high-ticket customer acquisition pipelines—we engineer from scratch.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => handleNav('/contact')}
              className="group w-full sm:w-auto btn-orange-glow px-9 py-4 rounded-full font-mono text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <span>Initiate Handshake Protocol</span>
              <ArrowRight className="w-4 h-4 text-white transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="pt-8 text-xs font-mono text-slate-400">
            Qypulse (A Daughter Company of Reverie Synaptic Pulse) &bull; Direct Protocol Line: +91 93637 05613 &bull; Official: <a href="mailto:admin@reveriesynapticpulse.com" className="text-[#82313B] hover:underline">admin@reveriesynapticpulse.com</a>
          </div>

        </Reveal>
      </section>

    </div>
  );
}
