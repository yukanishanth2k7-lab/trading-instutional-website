import React, { useState, useEffect, useRef, memo } from 'react';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';

const INITIAL_PAIRS = [
  { symbol: 'XAUUSD', name: 'Gold Spot', price: 2748.35, prevPrice: 2748.35, change24h: 1.42, decimals: 2, unit: '$', spread: '0.12' },
  { symbol: 'EURUSD', name: 'Euro / USD', price: 1.08452, prevPrice: 1.08452, change24h: 0.38, decimals: 5, unit: '', spread: '0.6' },
  { symbol: 'GBPUSD', name: 'GBP / USD', price: 1.29814, prevPrice: 1.29814, change24h: -0.22, decimals: 5, unit: '', spread: '0.8' },
  { symbol: 'US30', name: 'Dow Jones', price: 42890.50, prevPrice: 42890.50, change24h: 0.65, decimals: 1, unit: '', spread: '1.5' },
  { symbol: 'BTCUSD', name: 'Bitcoin', price: 84320.00, prevPrice: 84320.00, change24h: 3.15, decimals: 2, unit: '$', spread: '0.50' },
];

function formatPairPrice(price, decimals, unit) {
  if (decimals === 5) return unit + price.toFixed(5);
  return unit + price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

const TickerPairCard = memo(function TickerPairCard({ pair, flash }) {
  const isPositive = pair.change24h >= 0;

  let borderStyle = 'border-white/[0.12] bg-[#0f1522]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]';
  let priceColor = 'text-[#F5F5F0]';
  if (flash === 'up') {
    borderStyle = 'border-emerald-400/70 bg-emerald-500/15 text-emerald-300 shadow-[inset_0_1px_0_rgba(167,243,208,0.22)]';
    priceColor = 'text-emerald-300';
  } else if (flash === 'down') {
    borderStyle = 'border-rose-400/70 bg-rose-500/15 text-rose-300 shadow-[inset_0_1px_0_rgba(254,205,211,0.22)]';
    priceColor = 'text-rose-300';
  }

  return (
    <div className={`flex items-center gap-2.5 shrink-0 px-3.5 py-1.5 rounded-xl border font-mono transition-colors duration-200 ${borderStyle}`}>
      <div className="flex items-center gap-1.5">
        <span className="font-bold text-[#F5F5F0] tracking-wide">{pair.symbol}</span>
        <span className="text-[9px] text-[#A3A3A3] uppercase">{pair.name}</span>
      </div>

      <span className={`font-bold transition-colors duration-200 ${priceColor}`}>
        {formatPairPrice(pair.price, pair.decimals, pair.unit)}
      </span>

      <span
        className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded border ${
          isPositive
            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
            : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
        }`}
      >
        {isPositive ? (
          <TrendingUp className="w-3 h-3 mr-0.5 inline text-emerald-400" />
        ) : (
          <TrendingDown className="w-3 h-3 mr-0.5 inline text-rose-400" />
        )}
        {isPositive ? '+' : ''}{pair.change24h.toFixed(2)}%
      </span>

      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10">
        Spr: {pair.spread}p
      </span>
    </div>
  );
});

export default function MarketTicker() {
  const [pairs, setPairs] = useState(INITIAL_PAIRS);
  const [flashStates, setFlashStates] = useState({});
  const [tickCount, setTickCount] = useState(214);
  const [latency, setLatency] = useState(8);
  const [isLiveWs, setIsLiveWs] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);
  const [isTabActive, setIsTabActive] = useState(() => (typeof document !== 'undefined' ? !document.hidden : true));

  const containerRef = useRef(null);
  const pairsRef = useRef(INITIAL_PAIRS);
  const pendingTicksRef = useRef(0);
  const pendingFlashRef = useRef({});
  const flashTimerRef = useRef(null);
  const isDirtyRef = useRef(false);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const onVisibilityChange = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const el = containerRef.current;
    let observer = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = Boolean(entries[0]?.isIntersecting);
          isVisibleRef.current = visible;
          setIsInViewport(visible);
        },
        { threshold: 0.01 }
      );
      observer.observe(el);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (observer) observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const isLowSpec =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency || 4) <= 4 ||
        (navigator.deviceMemory || 4) <= 4 ||
        Boolean(navigator.connection && navigator.connection.saveData));
    const flushIntervalMs = isLowSpec ? 1600 : 1000;

    const stageTick = (symbol, newPrice, newChange) => {
      const next = pairsRef.current.map((p) => {
        if (p.symbol !== symbol) return p;
        const dir = newPrice > p.price ? 'up' : (newPrice < p.price ? 'down' : null);
        if (dir) {
          pendingFlashRef.current[symbol] = dir;
        }
        return {
          ...p,
          prevPrice: p.price,
          price: newPrice,
          change24h: newChange !== undefined ? newChange : p.change24h
        };
      });
      pairsRef.current = next;
      pendingTicksRef.current += 1;
      isDirtyRef.current = true;
    };

    let ws = null;
    try {
      ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@ticker/paxgusdt@ticker');
      ws.onopen = () => setIsLiveWs(true);
      ws.onmessage = (event) => {
        if (document.hidden || !isVisibleRef.current) return;
        try {
          const msg = JSON.parse(event.data);
          const livePrice = parseFloat(msg.c);
          const priceChange = parseFloat(msg.P);
          const sym = msg.s === 'PAXGUSDT' ? 'XAUUSD' : (msg.s === 'BTCUSDT' ? 'BTCUSD' : null);
          if (sym && !isNaN(livePrice)) {
            stageTick(sym, livePrice, priceChange);
          }
        } catch (e) {}
      };
      ws.onerror = () => setIsLiveWs(false);
      ws.onclose = () => setIsLiveWs(false);
    } catch (e) {
      setIsLiveWs(false);
    }

    // Batched flush + simulated FX ticks only when tab and ticker are visible
    const interval = setInterval(() => {
      if (document.hidden || !isVisibleRef.current) return;

      const idx = Math.floor(Math.random() * pairsRef.current.length);
      const pair = pairsRef.current[idx];
      if (pair) {
        let delta = 0;
        if (pair.symbol === 'XAUUSD') {
          delta = (Math.random() - 0.49) * 0.45;
        } else if (pair.symbol === 'BTCUSD') {
          delta = (Math.random() - 0.48) * 14.5;
        } else if (pair.symbol === 'US30') {
          delta = (Math.random() - 0.49) * 4.2;
        } else {
          delta = (Math.random() - 0.49) * 0.00018;
        }
        const newPrice = Math.max(0.00001, pair.price + delta);
        const newChange = pair.change24h + (delta > 0 ? 0.01 : -0.01);
        stageTick(pair.symbol, newPrice, newChange);
      }

      if (isDirtyRef.current) {
        isDirtyRef.current = false;
        const deltaTicks = pendingTicksRef.current;
        pendingTicksRef.current = 0;
        const nextFlashes = pendingFlashRef.current;
        pendingFlashRef.current = {};

        setPairs(pairsRef.current);
        setTickCount((c) => c + deltaTicks);
        setLatency(Math.floor(6 + Math.random() * 6));

        if (Object.keys(nextFlashes).length > 0) {
          setFlashStates(nextFlashes);
          if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
          flashTimerRef.current = setTimeout(() => {
            setFlashStates({});
          }, 420);
        }
      }
    }, flushIntervalMs);

    return () => {
      if (ws) ws.close();
      clearInterval(interval);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full bg-[#060910] border-y border-white/[0.09] py-2 overflow-hidden relative z-30">
      <div className="flex items-center relative w-full">
        
        {/* Fixed Left Status Beacon in Original Financial Market Green */}
        <div className="flex items-center gap-3 shrink-0 pl-4 pr-6 py-1 bg-[#060910] z-20 border-r border-white/10">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 shadow-[inset_0_1px_0_rgba(167,243,208,0.18)] text-emerald-400 font-mono text-[11px] whitespace-nowrap">
            <span className="inline-flex rounded-full h-2 w-2 bg-emerald-500 live-dot-subtle" />
            <span className="font-bold tracking-wider">
              {isLiveWs ? 'LIVE WS FEED' : 'REAL-TIME TICKER'}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-slate-400 font-mono text-[11px] whitespace-nowrap">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400 font-semibold">{latency}ms</span>
            <span className="text-stone-700">|</span>
            <span>Ticks: <span className="text-white font-bold">{tickCount.toLocaleString()}</span></span>
          </div>
        </div>

        {/* Continuous Horizontal Scrolling Track */}
        <div className="flex overflow-hidden relative w-full">
          <div
            className="ticker-marquee-track flex items-center gap-4 py-1"
            style={{ animationPlayState: isInViewport && isTabActive ? 'running' : 'paused' }}
          >
            {[0, 1].map((dup) =>
              pairs.map((pair) => (
                <TickerPairCard
                  key={`${dup}-${pair.symbol}`}
                  pair={pair}
                  flash={flashStates[pair.symbol]}
                />
              ))
            )}
          </div>

          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#060910] to-transparent z-10" />
        </div>

      </div>
    </div>
  );
}
