import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BarChart2,
  LineChart,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
} from 'lucide-react';
import Reveal from './Reveal';
import { useGlidingIndicator } from '../utils/useGlidingIndicator';
import { SITE_FACTS } from '../data/siteFacts';

const { chartSymbol, symbolLabel, priceEndpoint, disclosure } = SITE_FACTS.chartFeed;

const TIMEFRAMES = [
  { id: '1m', label: '1M', tvInterval: '1' },
  { id: '5m', label: '5M', tvInterval: '5' },
  { id: '15m', label: '15M', tvInterval: '15' },
  { id: '1h', label: '1H', tvInterval: '60' },
  { id: '4h', label: '4H', tvInterval: '240' },
  { id: '1d', label: '1D', tvInterval: 'D' },
];

export default function LiveTradingGraph() {
  const [timeframe, setTimeframe] = useState('15m');
  const [chartStyle, setChartStyle] = useState('candles'); // 'candles' | 'area'
  const [chartTheme, setChartTheme] = useState('light'); // 'light' | 'dark'
  const [showEma20, setShowEma20] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [spotPrice, setSpotPrice] = useState(null);
  const [shouldLoadFeed, setShouldLoadFeed] = useState(false);

  const shellRef = useRef(null);
  const viewportRef = useRef(null);

  useEffect(() => {
    if (shouldLoadFeed || typeof window === 'undefined') return undefined;
    if (window.location.hash === '#live-chart') {
      setShouldLoadFeed(true);
      return undefined;
    }
    const el = viewportRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadFeed(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadFeed(true);
          io.disconnect();
        }
      },
      { rootMargin: '40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldLoadFeed]);

  // Fetch CORS-open live Spot XAU/USD ticker only once terminal enters view
  useEffect(() => {
    if (!shouldLoadFeed) return undefined;
    let active = true;
    const fetchSpot = async () => {
      try {
        const res = await fetch(priceEndpoint);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Number.isFinite(Number(data?.price))) {
          setSpotPrice(Number(data.price));
        }
      } catch (err) {}
    };
    fetchSpot();
    const id = window.setInterval(() => {
      if (!document.hidden) fetchSpot();
    }, 30000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [shouldLoadFeed]);

  const { containerRef: styleTrayRef, setItemRef: setStyleItemRef, indicator: styleIndicator } =
    useGlidingIndicator(chartStyle);
  const { containerRef: tfTrayRef, setItemRef: setTfItemRef, indicator: tfIndicator } =
    useGlidingIndicator(timeframe);

  const activeTimeframe = TIMEFRAMES.find((tf) => tf.id === timeframe) || TIMEFRAMES[2];

  // Build TradingView Advanced Chart embed URL locked cleanly to FX_IDC:XAUUSD (no watchlist sidebar)
  const iframeSrc = useMemo(() => {
    const hostname =
      typeof window !== 'undefined' ? window.location.hostname || 'localhost' : 'qypulse.com';
    const pageUri =
      typeof window !== 'undefined'
        ? window.location.href.replace(/^https?:\/\//, '')
        : 'qypulse.com/';

    const settings = {
      autosize: true,
      symbol: chartSymbol,
      interval: activeTimeframe.tvInterval,
      timezone: 'Asia/Kolkata',
      theme: chartTheme,
      style: chartStyle === 'area' ? '3' : '1',
      locale: 'en',
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_side_toolbar: false,
      hide_legend: false,
      allow_symbol_change: false,
      save_image: true,
      withdateranges: true,
      details: false,
      calendar: false,
      ...(chartTheme === 'dark'
        ? {
            backgroundColor: 'rgba(12, 22, 45, 1)',
            gridColor: 'rgba(255, 255, 255, 0.06)',
          }
        : {
            backgroundColor: 'rgba(255, 255, 255, 1)',
            gridColor: 'rgba(15, 23, 42, 0.06)',
          }),
      studies: showEma20 ? ['STD;EMA'] : [],
      support_host: 'https://www.tradingview.com',
      utm_source: hostname,
      utm_medium: 'widget',
      utm_campaign: 'advanced-chart',
      'page-uri': pageUri,
    };

    return `https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=en#${encodeURIComponent(
      JSON.stringify(settings)
    )}`;
  }, [activeTimeframe.tvInterval, chartStyle, chartTheme, showEma20]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    const el = shellRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {}
  };

  return (
    <section id="live-chart" className="py-12 sm:py-20 bg-[#07090e] border-t border-b border-white/10 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <Reveal className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight leading-tight">
              Real-Time <span className="text-gradient-orange">Institutional Feeds</span>
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-2xl font-light">
              {disclosure}
            </p>
          </div>
        </Reveal>

        {/* Real-Time Terminal Shell */}
        <div
          ref={shellRef}
          className="navy-chart-terminal flex flex-col"
        >
          {/* Outer Header Controls */}
          <div className="p-3.5 sm:p-5 rounded-t-3xl border border-[#101B35]/35 border-b-white/[0.10] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0c162d]">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Gold Spot / U.S. Dollar // Global Spot
                </div>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <span className="text-xl sm:text-2xl font-black font-heading text-white tracking-wide">
                    {symbolLabel}
                  </span>
                  {spotPrice != null && (
                    <span className="text-sm sm:text-base font-mono font-bold text-emerald-400 tabular-nums">
                      ${spotPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto justify-start md:justify-end">
              {/* Candles / Area Selector */}
              <div ref={styleTrayRef} className="liquid-tray relative w-full sm:w-auto grid grid-cols-2 sm:flex items-center p-1 rounded-full">
                <span
                  aria-hidden="true"
                  className={`gliding-tab-indicator ${
                    styleIndicator.animate ? 'gliding-tab-indicator--animated' : ''
                  }`}
                  style={{
                    width: `${styleIndicator.width}px`,
                    height: `${styleIndicator.height}px`,
                    transform: `translate3d(${styleIndicator.left}px, ${styleIndicator.top}px, 0)`,
                    opacity: styleIndicator.visible ? 1 : 0,
                  }}
                >
                  <span
                    className={`block w-full h-full rounded-full bg-[#93404A] navy-inset-active ${
                      styleIndicator.moveSeq > 0
                        ? styleIndicator.moveSeq % 2 === 1
                          ? 'liquid-squish-a'
                          : 'liquid-squish-b'
                        : ''
                    }`}
                  />
                </span>
                <button
                  ref={setStyleItemRef('candles')}
                  type="button"
                  onClick={() => setChartStyle('candles')}
                  className={`liquid-toggle-btn relative z-[1] justify-center px-3.5 py-2 sm:py-1 min-h-[44px] sm:min-h-0 rounded-full text-xs font-mono flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D48E96]/70 ${
                    chartStyle === 'candles'
                      ? 'text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Candlestick View"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Candles</span>
                </button>
                <button
                  ref={setStyleItemRef('area')}
                  type="button"
                  onClick={() => setChartStyle('area')}
                  className={`liquid-toggle-btn relative z-[1] justify-center px-3.5 py-2 sm:py-1 min-h-[44px] sm:min-h-0 rounded-full text-xs font-mono flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D48E96]/70 ${
                    chartStyle === 'area'
                      ? 'text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Area Curve View"
                >
                  <LineChart className="w-3.5 h-3.5" />
                  <span>Area</span>
                </button>
              </div>

              {/* Timeframes Selector */}
              <div ref={tfTrayRef} className="liquid-tray relative w-full sm:w-auto grid grid-cols-6 sm:flex items-center p-1 rounded-full">
                <span
                  aria-hidden="true"
                  className={`gliding-tab-indicator ${
                    tfIndicator.animate ? 'gliding-tab-indicator--animated' : ''
                  }`}
                  style={{
                    width: `${tfIndicator.width}px`,
                    height: `${tfIndicator.height}px`,
                    transform: `translate3d(${tfIndicator.left}px, ${tfIndicator.top}px, 0)`,
                    opacity: tfIndicator.visible ? 1 : 0,
                  }}
                >
                  <span
                    className={`block w-full h-full rounded-full bg-white/15 border border-[#D48E96]/50 navy-inset-active ${
                      tfIndicator.moveSeq > 0
                        ? tfIndicator.moveSeq % 2 === 1
                          ? 'liquid-squish-a'
                          : 'liquid-squish-b'
                        : ''
                    }`}
                  />
                </span>
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.id}
                    ref={setTfItemRef(tf.id)}
                    type="button"
                    onClick={() => setTimeframe(tf.id)}
                    className={`liquid-toggle-btn relative z-[1] flex items-center justify-center px-1 sm:px-2.5 py-2 sm:py-1 min-h-[44px] sm:min-h-0 rounded-full text-[11px] sm:text-xs font-mono uppercase font-bold cursor-pointer border border-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D48E96]/70 ${
                      timeframe === tf.id
                        ? 'text-[#D48E96]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* EMA 20 Study Toggle */}
                <button
                  type="button"
                  onClick={() => setShowEma20((prev) => !prev)}
                  className={`liquid-toggle-btn px-3.5 sm:px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-full border text-[11px] font-mono cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                    showEma20
                      ? 'border-cyan-400/45 bg-cyan-500/12 text-cyan-300 navy-inset-active liquid-squish-a'
                      : 'navy-inset-well border-white/10 text-slate-400 hover:text-white liquid-squish-b'
                  }`}
                >
                  EMA 20
                </button>

                {/* Chart Light / Dark Theme Toggle */}
                <button
                  type="button"
                  onClick={() => setChartTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                  className="liquid-toggle-btn inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-full border navy-inset-well border-white/10 text-slate-300 hover:text-white text-[11px] font-mono cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  title={chartTheme === 'light' ? 'Switch Chart to Dark' : 'Switch Chart to Light'}
                >
                  {chartTheme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                  <span>{chartTheme === 'light' ? 'Dark' : 'Light'}</span>
                </button>

                {/* Fullscreen */}
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="ml-auto sm:ml-0 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 rounded-full border navy-inset-well border-white/10 text-slate-300 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Chart'}
                  aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Chart'}
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Embedded XAU/USD Real-Time Chart */}
          <div
            ref={viewportRef}
            className={`w-full border-x border-[#101B35]/35 ${
              chartTheme === 'light' ? 'bg-white' : 'bg-[#0c162d]'
            } ${isFullscreen ? 'flex-1 min-h-0' : 'h-[340px] min-[400px]:h-[400px] sm:h-[520px] lg:h-[580px]'}`}
          >
            {shouldLoadFeed ? (
              <iframe
                key={iframeSrc}
                title="TradingView XAU/USD chart"
                lang="en"
                src={iframeSrc}
                scrolling="no"
                allow="fullscreen"
                style={{
                  userSelect: 'none',
                  boxSizing: 'border-box',
                  display: 'block',
                  width: '100%',
                  height: '100%',
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-center px-4 bg-[#0c162d]/95 text-slate-300">
                <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                  FX_IDC:XAUUSD • Real-Time TradingView Terminal
                </div>
                <button
                  type="button"
                  onClick={() => setShouldLoadFeed(true)}
                  className="min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-lg bg-[#93404A] text-white theme-keep-white font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  Load Real-Time Chart
                </button>
              </div>
            )}
          </div>

          {/* Minimal Institutional Footer Bar */}
          <div className="pl-4 pr-14 sm:px-4 py-2 rounded-b-3xl border border-[#101B35]/35 border-t-white/[0.08] bg-[#0a1328] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>
              Live interactive XAU/USD chart &bull; Timezone: IST (UTC+5:30)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
