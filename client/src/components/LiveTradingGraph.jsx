import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart2,
  LineChart
} from 'lucide-react';

const TRADING_OPTIONS = [
  { symbol: 'XAUUSD', tvSymbol: 'OANDA:XAUUSD', feed: 'OANDA', name: 'Gold / USD', tag: 'Metals' },
  { symbol: 'EURUSD', tvSymbol: 'OANDA:EURUSD', feed: 'OANDA', name: 'Euro / USD', tag: 'FX Major' },
  { symbol: 'GBPUSD', tvSymbol: 'OANDA:GBPUSD', feed: 'OANDA', name: 'Pound / USD', tag: 'FX Major' },
  { symbol: 'US30', tvSymbol: 'FOREXCOM:US30', feed: 'FOREXCOM', name: 'Dow Jones 30', tag: 'US Index' },
  { symbol: 'BTCUSD', tvSymbol: 'BITSTAMP:BTCUSD', feed: 'BITSTAMP', name: 'Bitcoin / USD', tag: 'Crypto' },
  { symbol: 'NAS100', tvSymbol: 'FOREXCOM:NAS100', feed: 'FOREXCOM', name: 'Nasdaq 100', tag: 'Tech Index' }
];

const TIMEFRAMES = [
  { id: '1m', label: '1M', tvInterval: '1' },
  { id: '5m', label: '5M', tvInterval: '5' },
  { id: '15m', label: '15M', tvInterval: '15' },
  { id: '1h', label: '1H', tvInterval: '60' },
  { id: '1d', label: '1D', tvInterval: 'D' }
];

export default function LiveTradingGraph() {
  const [selectedSymbol, setSelectedSymbol] = useState('XAUUSD');
  const [timeframe, setTimeframe] = useState('15m');
  const [chartMode, setChartMode] = useState('candles'); // 'candles' | 'area'
  const [showEma, setShowEma] = useState(true);
  const [chartHeight, setChartHeight] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 440 : 560
  );

  const widgetContainerRef = useRef(null);

  const activeOpt = TRADING_OPTIONS.find((o) => o.symbol === selectedSymbol) || TRADING_OPTIONS[0];
  const activeTimeframe = TIMEFRAMES.find((tf) => tf.id === timeframe) || TIMEFRAMES[2];

  useEffect(() => {
    const handleResize = () => {
      setChartHeight(window.innerWidth < 640 ? 440 : 560);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const container = widgetContainerRef.current;
    if (!container) return;

    let isCancelled = false;

    // Defer mounting by one tick so React 18 StrictMode cleanup cancels before script injection
    const mountTimer = setTimeout(() => {
      if (isCancelled || !widgetContainerRef.current) return;

      container.innerHTML = '';

      const widgetDiv = document.createElement('div');
      widgetDiv.className = 'tradingview-widget-container__widget';
      widgetDiv.style.height = `${chartHeight}px`;
      widgetDiv.style.width = '100%';
      container.appendChild(widgetDiv);

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.type = 'text/javascript';
      script.async = true;
      script.textContent = JSON.stringify({
        autosize: false,
        width: '100%',
        height: chartHeight,
        symbol: activeOpt.tvSymbol,
        interval: activeTimeframe.tvInterval,
        timezone: 'Etc/UTC',
        theme: 'dark',
        style: chartMode === 'candles' ? '1' : '3',
        locale: 'en',
        backgroundColor: '#06080d',
        gridColor: 'rgba(255, 255, 255, 0.06)',
        withdateranges: true,
        hide_top_toolbar: false,
        hide_side_toolbar: false,
        hide_legend: false,
        hide_volume: false,
        allow_symbol_change: true,
        save_image: false,
        calendar: false,
        watchlist: TRADING_OPTIONS.map((opt) => opt.tvSymbol),
        studies: showEma
          ? [{ id: 'MAExp@tv-basicstudies', inputs: { length: 20 } }]
          : [],
        support_host: 'https://www.tradingview.com'
      });

      container.appendChild(script);
    }, 0);

    return () => {
      isCancelled = true;
      clearTimeout(mountTimer);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [activeOpt.tvSymbol, activeTimeframe.tvInterval, chartMode, showEma, chartHeight]);

  return (
    <section className="py-20 bg-[#07090e] border-t border-b border-white/10 relative z-10 overflow-hidden">
      {/* Ambient Radial Lighting */}
      <div className="absolute top-10 left-1/3 w-[650px] h-[350px] bg-[#FF6B00]/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[350px] bg-cyan-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#FF6B00]/30 bg-[#0d111a]/90 backdrop-blur-xl mb-3 shadow-[0_0_20px_rgba(255,107,0,0.15)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B00] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6B00]" />
              </span>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#FF9D42] font-bold">
                LIVE MARKET CHARTS // REAL-TIME STREAM
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight leading-tight">
              Real-Time <span className="text-gradient-orange">Institutional Feeds</span>
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-2xl font-light">
              Live streaming candlestick and price feeds directly from global market exchanges in real time across metals, FX majors, indices, and digital assets.
            </p>
          </div>

          {/* Live Stream Status Pill */}
          <div className="flex items-center gap-3 bg-[#0d111a] border border-white/10 rounded-2xl px-4 py-2.5 backdrop-blur-xl font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300 font-semibold">LIVE MARKET FEED</span>
            </div>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-400 font-bold">REAL-TIME STREAM</span>
          </div>
        </div>

        {/* Trading Options Asset Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-6">
          {TRADING_OPTIONS.map((opt) => {
            const isSelected = selectedSymbol === opt.symbol;
            return (
              <button
                key={opt.symbol}
                type="button"
                onClick={() => setSelectedSymbol(opt.symbol)}
                className={`p-3.5 rounded-xl text-left transition-all relative overflow-hidden cursor-pointer border ${
                  isSelected
                    ? 'bg-[#0d111a] border-[#FF6B00] shadow-lg shadow-[#FF6B00]/20'
                    : 'bg-[#090c13]/70 hover:bg-[#0d111a] border-white/5 hover:border-white/15'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#FF6B00] to-[#FF9D42]" />
                )}
                <div className="flex items-center justify-between mb-1">
                  <span className="font-heading font-black text-white text-sm tracking-wide">
                    {opt.symbol}
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-slate-400">
                    {opt.tag}
                  </span>
                </div>
                <div className="text-xs text-slate-400 truncate mb-1.5 font-light">{opt.name}</div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-slate-400">{opt.feed}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold ${
                      isSelected ? 'text-[#FF9D42]' : 'text-emerald-400'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pure Live Trading Display Card */}
        <div className="glass-card rounded-3xl border border-white/10 bg-[#090c13]/90 backdrop-blur-2xl overflow-hidden shadow-2xl">
          {/* Top Display Bar: Active Instrument & Chart Controls */}
          <div className="p-4 sm:p-5 border-b border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  {activeOpt.name} // {activeOpt.tag}
                </div>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <span className="text-xl sm:text-2xl font-black font-heading text-white tracking-wide">
                    {activeOpt.symbol}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {activeOpt.tvSymbol}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeframe & Display Mode Controls */}
            <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto justify-end">
              {/* Chart Mode Toggle */}
              <div className="flex items-center bg-[#0d111a] p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setChartMode('candles')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                    chartMode === 'candles'
                      ? 'bg-[#FF6B00] text-black font-bold shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Candlestick View"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Candles</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('area')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                    chartMode === 'area'
                      ? 'bg-[#FF6B00] text-black font-bold shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Area Curve View"
                >
                  <LineChart className="w-3.5 h-3.5" />
                  <span>Area</span>
                </button>
              </div>

              {/* Timeframes */}
              <div className="flex items-center bg-[#0d111a] p-1 rounded-xl border border-white/10">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setTimeframe(tf.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono uppercase font-bold transition-all cursor-pointer ${
                      timeframe === tf.id
                        ? 'bg-white/15 text-[#FF9D42] border border-[#FF6B00]/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>

              {/* EMA 20 Indicator Toggle */}
              <button
                type="button"
                onClick={() => setShowEma(!showEma)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition-all cursor-pointer ${
                  showEma
                    ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300'
                    : 'border-white/10 bg-transparent text-slate-500'
                }`}
              >
                EMA 20
              </button>
            </div>
          </div>

          {/* Live Real-Time Chart Container */}
          <div className="bg-[#06080d] p-2 sm:p-4">
            <div
              ref={widgetContainerRef}
              className="tradingview-widget-container w-full rounded-2xl overflow-hidden"
              style={{ width: '100%', height: `${chartHeight}px` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
