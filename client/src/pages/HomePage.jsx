import React, { useState } from 'react';
import {
  ArrowRight,
  Zap,
  TrendingUp,
  Cpu,
  Network,
  ShieldCheck,
  Layers,
  Code2,
  Sliders,
  ChevronRight,
  Activity,
  Radio,
  MapPin,
  CheckCircle2,
  Terminal,
  Send,
  Sparkles
} from 'lucide-react';
import LiveTradingGraph from '../components/LiveTradingGraph';
import InteractiveQuantCore from '../components/InteractiveQuantCore';
import LaunchCountdown from '../components/LaunchCountdown';
import Reveal from '../components/Reveal';

export default function HomePage({ navigate }) {
  // Strategy Simulator State (Section 3)
  const [capital, setCapital] = useState(50000);
  const [riskTier, setRiskTier] = useState('balanced'); // conservative, balanced, aggressive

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
    <div className="relative bg-[#050505] text-[#F5F5F0] overflow-hidden">
      
      {/* ========================================================================= */}
      {/* SECTION 1: THE LIVING INTELLIGENCE UNIVERSE (FULL-BLEED 3D ENVIRONMENT)   */}
      {/* ========================================================================= */}
      <section className="relative min-h-[680px] sm:min-h-[720px] lg:min-h-[720px] flex items-center pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-44 lg:pb-10 bg-[#07090e] overflow-hidden">
        {/* Expansive Full-Bleed 3D WebGL Environment */}
        <div className="absolute inset-0 z-0">
          <InteractiveQuantCore />
        </div>

        {/* Subtle refractive top edge highlight */}
        <div className="absolute top-0 inset-x-0 h-px pointer-events-none z-10 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Upper-Right Launch Countdown Overlay (stays clear of 3D visualization & preserves left hero column) */}
        <div className="hidden lg:block absolute top-4 inset-x-0 z-20 pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-end">
            <LaunchCountdown />
          </div>
        </div>

        {/* Foreground Hero Typography (pointer-events-none wrapper lets open space interact directly with 3D scene) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 pointer-events-none">
          <div className="text-left flex flex-col items-start">
            {/* Master Headline */}
            <h1 className="hero-anton-heading pointer-events-auto select-text animate-hero-enter text-4xl sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem] font-black font-heading tracking-tight text-[#F8FAFC] leading-[1.08] max-w-full lg:max-w-[780px]" style={{ animationDelay: '90ms' }}>
              Quantitative Intelligence <br />
              <span className="text-gradient-orange">
                Engineered for Institutional Scale
              </span>
            </h1>

            {/* Restrained Subtitle */}
            <p className="pointer-events-auto select-text animate-hero-enter mt-2.5 max-w-lg text-sm sm:text-base text-slate-300 leading-relaxed font-light" style={{ animationDelay: '160ms' }}>
              Qypulse — the daughter company of Reverie Synaptic Pulse (RSP) — builds institutional algorithmic trading software, AI automation systems, and custom software that help traders and SMBs across India operate faster, reduce manual work, and scale with confidence.
            </p>

            {/* Action CTAs */}
            <div className="pointer-events-auto animate-hero-enter max-w-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mt-5 w-full sm:w-auto" style={{ animationDelay: '220ms' }}>
              <button
                onClick={() => handleNav('/contact')}
                className="group btn-orange-glow px-8 py-3.5 rounded-full font-mono font-bold text-xs tracking-widest uppercase flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>Initiate Protocol</span>
                <ArrowRight className="w-4 h-4 text-white transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => handleNav('/algorithmic-trading-solutions')}
                className="group px-7 py-3.5 rounded-full liquid-pill text-[#F8FAFC] hover:text-[#82313B] font-mono text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Explore Algo Models</span>
                <ChevronRight className="w-4 h-4 text-[#93404A] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Institutional Telemetry Row */}
            <div className="pointer-events-auto max-w-lg grid grid-cols-3 gap-3 mt-5 w-full">
              <div className="animate-hero-enter glass-card p-3.5 rounded-2xl text-left hover:border-[#93404A]/45" style={{ animationDelay: '280ms' }}>
                <div className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">Execution</div>
                <div className="text-lg sm:text-xl font-black font-heading text-[#93404A] mt-0.5">&lt; 12ms</div>
                <div className="text-[9px] font-mono text-[#82313B] mt-0.5">FIX 4.4</div>
              </div>
              <div className="animate-hero-enter glass-card p-3.5 rounded-2xl text-left hover:border-[#93404A]/45" style={{ animationDelay: '340ms' }}>
                <div className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">Custody</div>
                <div className="text-lg sm:text-xl font-black font-heading text-[#93404A] mt-0.5">100%</div>
                <div className="text-[9px] font-mono text-[#82313B] mt-0.5">Non-Custodial</div>
              </div>
              <div className="animate-hero-enter glass-card p-3.5 rounded-2xl text-left hover:border-[#93404A]/45" style={{ animationDelay: '400ms' }}>
                <div className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">Win Rate</div>
                <div className="text-lg sm:text-xl font-black font-heading text-[#93404A] mt-0.5">89.4%</div>
                <div className="text-[9px] font-mono text-[#82313B] mt-0.5">Volume Delta</div>
              </div>
            </div>
          </div>

          <div className="lg:hidden mt-8">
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
      <section className="py-24 border-t border-white/[0.08] bg-[#090b10] relative z-10" style={{ contain: 'layout style' }}>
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
      <section className="py-24 border-t border-white/[0.08] bg-[#07090e] relative z-10" style={{ contain: 'layout style' }}>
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
            <div className="glass-card p-8 sm:p-10 rounded-3xl border border-white/10 hover:border-emerald-500/30">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">MODEL 01 // QUANTITATIVE ENVELOPE</span>
                  <h3 className="text-2xl font-bold text-[#F8FAFC] font-heading mt-0.5">Strategy Yield Calculator</h3>
                </div>
                <div className="flex gap-1 p-1 rounded-full liquid-tray">
                  {['conservative', 'balanced', 'aggressive'].map((tier) => (
                    <button
                      key={tier}
                      onClick={() => setRiskTier(tier)}
                      className={`inset-nav-tab px-3.5 py-1.5 rounded-full text-xs font-mono uppercase cursor-pointer ${
                        riskTier === tier
                          ? 'bg-[#93404A] text-white font-bold inset-pill-active'
                          : 'text-slate-400 hover:text-white hover:bg-white/25'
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
                    <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Capital Allocation</label>
                    {/* Custom integer input box */}
                    <div className="inset-field flex items-center gap-1.5 rounded-lg px-2.5 py-1 border">
                      <span className="text-xs font-mono text-[#82313B] font-bold">$</span>
                      <input
                        type="number"
                        min="1000"
                        step="1000"
                        value={capital || ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                          setCapital(isNaN(val) ? 0 : Math.max(0, val));
                        }}
                        placeholder="Custom value"
                        className="w-28 bg-transparent text-right font-mono font-bold text-sm text-[#F8FAFC] focus:outline-none"
                      />
                      <span className="text-[10px] font-mono text-slate-500">USD</span>
                    </div>
                  </div>

                  <input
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
                    <span>$100k</span>
                    <span>$250k</span>
                    <span>$500k+</span>
                  </div>

                  {/* Preset and custom choice buttons */}
                  <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mr-1">Presets:</span>
                    {[25000, 50000, 100000, 250000, 500000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCapital(preset)}
                        className={`inset-nav-tab px-2.5 py-1 rounded-md text-[10px] font-mono cursor-pointer ${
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
      <section className="py-28 border-t border-white/[0.08] bg-gradient-to-b from-[#090b10] to-[#07090e] relative z-10 text-center" style={{ contain: 'layout style' }}>
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="cyber-badge">
            <Terminal className="w-4 h-4 text-[#93404A]" />
            <span>// INITIATE ARCHITECTURE HANDSHAKE</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-black font-heading text-[#F5F5F0] tracking-tight leading-tight">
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
