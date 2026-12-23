import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  BarChart2,
  LineChart,
  CandlestickChart,
  Crosshair,
  TrendingUp,
  Minus,
  SlidersHorizontal,
  Square,
  Pencil,
  Ruler,
  Eye,
  EyeOff,
  Undo2,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Camera,
  Maximize2,
  Minimize2,
  Settings,
  ChevronDown,
} from 'lucide-react';
import Reveal from './Reveal';
import { useTheme } from '../context/ThemeContext';

const ACTIVE_INSTRUMENT = {
  symbol: 'XAUUSD',
  feed: 'GLOBAL SPOT',
  name: 'Gold / USD',
  tag: 'Metals',
  streamSymbol: 'PAXGUSDT',
};

const TIMEFRAMES = [
  { id: '1m', label: '1M', interval: '1m', stepMs: 60_000 },
  { id: '5m', label: '5M', interval: '5m', stepMs: 300_000 },
  { id: '15m', label: '15M', interval: '15m', stepMs: 900_000 },
  { id: '1h', label: '1H', interval: '1h', stepMs: 3_600_000 },
  { id: '1d', label: '1D', interval: '1d', stepMs: 86_400_000 },
];

const RANGE_PRESETS = [
  { id: '1D', label: '1D', timeframe: '15m', count: 96 },
  { id: '5D', label: '5D', timeframe: '1h', count: 120 },
  { id: '1M', label: '1M', timeframe: '1d', count: 32 },
  { id: '3M', label: '3M', timeframe: '1d', count: 90 },
  { id: 'ALL', label: 'ALL', timeframe: '1d', count: 260 },
];

const CHART_STYLES = [
  { id: 'candles', label: 'Candles' },
  { id: 'hollow', label: 'Hollow Candles' },
  { id: 'line', label: 'Line' },
  { id: 'area', label: 'Area' },
];

const DRAWING_TOOLS = [
  { id: 'crosshair', label: 'Crosshair / Pan', icon: Crosshair },
  { id: 'trendline', label: 'Trendline', icon: TrendingUp },
  { id: 'hline', label: 'Horizontal Line', icon: Minus },
  { id: 'fib', label: 'Fib Retracement', icon: SlidersHorizontal },
  { id: 'rect', label: 'Rectangle Zone', icon: Square },
  { id: 'brush', label: 'Freehand Brush', icon: Pencil },
  { id: 'measure', label: 'Price Ruler', icon: Ruler },
];

const FIB_LEVELS = [
  { ratio: 0, color: '#94a3b8' },
  { ratio: 0.236, color: '#f87171' },
  { ratio: 0.382, color: '#fbbf24' },
  { ratio: 0.5, color: '#34d399' },
  { ratio: 0.618, color: '#22d3ee' },
  { ratio: 0.786, color: '#818cf8' },
  { ratio: 1, color: '#94a3b8' },
];

const REST_ENDPOINTS = [
  'https://data-api.binance.vision/api/v3/klines',
  'https://api.binance.com/api/v3/klines',
];

const WS_ENDPOINTS = [
  'wss://data-stream.binance.vision/ws',
  'wss://stream.binance.com:9443/ws',
];

function isConstrainedDevice() {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  return saveData || cores <= 4 || memory <= 4;
}

function parseRestKlines(rows) {
  return rows.map((k) => ({
    time: Number(k[0]),
    open: parseFloat(k[1]),
    high: parseFloat(k[2]),
    low: parseFloat(k[3]),
    close: parseFloat(k[4]),
    volume: parseFloat(k[5]),
  }));
}

function computeEmaSeries(bars, period) {
  const result = new Array(bars.length);
  if (bars.length === 0) return result;
  const k = 2 / (period + 1);
  let ema = bars[0].close;
  for (let i = 0; i < bars.length; i++) {
    ema = i === 0 ? bars[0].close : bars[i].close * k + ema * (1 - k);
    result[i] = ema;
  }
  return result;
}

function computeBollingerBands(bars, period = 20, mult = 2) {
  const upper = new Array(bars.length).fill(null);
  const middle = new Array(bars.length).fill(null);
  const lower = new Array(bars.length).fill(null);
  if (bars.length < period) return { upper, middle, lower };

  let sum = 0;
  for (let i = 0; i < bars.length; i++) {
    sum += bars[i].close;
    if (i >= period) sum -= bars[i - period].close;
    if (i >= period - 1) {
      const mean = sum / period;
      let variance = 0;
      for (let j = i - period + 1; j <= i; j++) {
        const d = bars[j].close - mean;
        variance += d * d;
      }
      const std = Math.sqrt(variance / period);
      middle[i] = mean;
      upper[i] = mean + mult * std;
      lower[i] = mean - mult * std;
    }
  }
  return { upper, middle, lower };
}

function formatUtcTime(ms, timeframeId) {
  const d = new Date(ms);
  if (timeframeId === '1d') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function timeToGlobalIndex(timeMs, barsAll, stepMs) {
  if (!barsAll.length) return 0;
  const lastIdx = barsAll.length - 1;
  if (timeMs <= barsAll[0].time) {
    return -((barsAll[0].time - timeMs) / stepMs);
  }
  if (timeMs >= barsAll[lastIdx].time) {
    return lastIdx + (timeMs - barsAll[lastIdx].time) / stepMs;
  }
  let lo = 0;
  let hi = lastIdx;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (barsAll[mid].time < timeMs) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function globalIndexToTime(globalIdx, barsAll, stepMs) {
  if (!barsAll.length) return Date.now();
  const clamped = Math.round(globalIdx);
  if (clamped >= 0 && clamped < barsAll.length) {
    return barsAll[clamped].time;
  }
  if (clamped < 0) {
    return barsAll[0].time + clamped * stepMs;
  }
  return barsAll[barsAll.length - 1].time + (clamped - (barsAll.length - 1)) * stepMs;
}

const UtcClock = memo(function UtcClock() {
  const [clock, setClock] = useState(() => new Date().toISOString().slice(11, 19));

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) {
        setClock(new Date().toISOString().slice(11, 19));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return <span className="text-[11px] font-mono text-slate-400 tabular-nums">{clock} (UTC)</span>;
});

function renderDrawingPrimitive(ctx, item, toX, priceToY, stepMs, padLeft, plotW, padTop, plotH, isLight = false) {
  const accent = isLight ? '#ea580c' : '#fff0dc';
  const accentFill = isLight ? 'rgba(234, 88, 12, 0.14)' : 'rgba(255, 240, 220, 0.12)';
  const accentStroke = isLight ? 'rgba(234, 88, 12, 0.85)' : 'rgba(255, 240, 220, 0.78)';
  const accentText = isLight ? '#ffffff' : '#000000';
  ctx.save();
  ctx.beginPath();
  ctx.rect(padLeft, padTop, plotW, plotH);
  ctx.clip();

  if (item.type === 'hline') {
    const y = Math.round(priceToY(item.price)) + 0.5;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = accent;
    ctx.fillRect(padLeft + 8, y - 18, 66, 16);
    ctx.fillStyle = accentText;
    ctx.font = '600 10px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.price.toFixed(2), padLeft + 12, y - 6);
  } else if (item.type === 'trendline' && item.p1 && item.p2) {
    const x1 = toX(item.p1.time);
    const y1 = priceToY(item.p1.price);
    const x2 = toX(item.p2.time);
    const y2 = priceToY(item.p2.price);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    [
      [x1, y1],
      [x2, y2],
    ].forEach(([px, py]) => {
      ctx.fillStyle = isLight ? '#ffffff' : '#000000';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (item.type === 'rect' && item.p1 && item.p2) {
    const x1 = toX(item.p1.time);
    const y1 = priceToY(item.p1.price);
    const x2 = toX(item.p2.time);
    const y2 = priceToY(item.p2.price);
    const rx = Math.min(x1, x2);
    const ry = Math.min(y1, y2);
    const rw = Math.abs(x2 - x1);
    const rh = Math.abs(y2 - y1);

    ctx.fillStyle = accentFill;
    ctx.strokeStyle = accentStroke;
    ctx.lineWidth = 1.25;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
  } else if (item.type === 'fib' && item.p1 && item.p2) {
    const x1 = toX(item.p1.time);
    const x2 = toX(item.p2.time);
    const leftX = Math.min(x1, x2);
    const rightX = Math.max(x1, x2, leftX + 40);
    const spanPrice = item.p2.price - item.p1.price;

    for (let i = 0; i < FIB_LEVELS.length; i++) {
      const lvl = FIB_LEVELS[i];
      const levelPrice = item.p2.price - spanPrice * lvl.ratio;
      const ly = Math.round(priceToY(levelPrice)) + 0.5;

      if (i > 0) {
        const prevPrice = item.p2.price - spanPrice * FIB_LEVELS[i - 1].ratio;
        const prevY = priceToY(prevPrice);
        ctx.fillStyle = `${lvl.color}14`;
        ctx.fillRect(leftX, Math.min(ly, prevY), rightX - leftX, Math.abs(ly - prevY));
      }

      ctx.strokeStyle = lvl.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, ly);
      ctx.lineTo(rightX, ly);
      ctx.stroke();

      ctx.fillStyle = lvl.color;
      ctx.font = '500 10px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${lvl.ratio.toFixed(3)} (${levelPrice.toFixed(2)})`, leftX + 4, ly - 3);
    }
  } else if (item.type === 'brush' && item.points && item.points.length > 1) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < item.points.length; i++) {
      const px = toX(item.points[i].time);
      const py = priceToY(item.points[i].price);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (item.type === 'measure' && item.p1 && item.p2) {
    const x1 = toX(item.p1.time);
    const y1 = priceToY(item.p1.price);
    const x2 = toX(item.p2.time);
    const y2 = priceToY(item.p2.price);
    const diff = item.p2.price - item.p1.price;
    const pct = item.p1.price ? (diff / item.p1.price) * 100 : 0;
    const barsCount = Math.max(1, Math.round(Math.abs(item.p2.time - item.p1.time) / stepMs));
    const isUp = diff >= 0;

    ctx.fillStyle = isUp ? 'rgba(16, 185, 129, 0.16)' : 'rgba(244, 63, 94, 0.16)';
    ctx.strokeStyle = isUp ? '#10b981' : '#f43f5e';
    ctx.lineWidth = 1.2;
    ctx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    ctx.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));

    const label = `${isUp ? '+' : ''}${diff.toFixed(2)} (${isUp ? '+' : ''}${pct.toFixed(2)}%) · ${barsCount}b`;
    ctx.font = '600 10px "Inter", system-ui, sans-serif';
    const boxW = Math.max(138, ctx.measureText(label).width + 14);
    const bx = Math.min(padLeft + plotW - boxW - 4, Math.max(padLeft + 4, (x1 + x2) / 2 - boxW / 2));
    const by = Math.max(padTop + 4, Math.min(y1, y2) - 24);
    ctx.fillStyle = isUp ? '#10b981' : '#f43f5e';
    ctx.fillRect(bx, by, boxW, 19);
    ctx.fillStyle = '#030409';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + boxW / 2, by + 13);
  }

  ctx.restore();
}

export default function LiveTradingGraph() {
  const { isLight } = useTheme();
  const [timeframe, setTimeframe] = useState('15m');
  const [chartStyle, setChartStyle] = useState('candles'); // 'candles' | 'hollow' | 'line' | 'area'
  const [showEma20, setShowEma20] = useState(true);
  const [showEma50, setShowEma50] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [showPriceLine, setShowPriceLine] = useState(true);
  const [logScale, setLogScale] = useState(false);
  const [activeTool, setActiveTool] = useState('crosshair');
  const [drawingsVisible, setDrawingsVisible] = useState(true);
  const [drawingsCount, setDrawingsCount] = useState(0);
  const [activeMenu, setActiveMenu] = useState(null); // 'style' | 'indicators' | 'settings' | null
  const [activeRangePreset, setActiveRangePreset] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chartHeight, setChartHeight] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 440 : 540
  );
  const [status, setStatus] = useState('connecting');
  const [legendBar, setLegendBar] = useState(null);

  const shellRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const barsRef = useRef([]);
  const hoverPosRef = useRef(null);
  const rafDrawRef = useRef(null);

  // Viewport & Interactive Drawing State
  const viewOffsetRef = useRef(0);
  const visibleCountRef = useRef(96);
  const drawingsRef = useRef([]);
  const pendingShapeRef = useRef(null);
  const interactionRef = useRef(null); // { mode: 'pan' | 'draw' | 'brush', startX, startClientX, startOffset, dragged }

  const activeTimeframe = TIMEFRAMES.find((tf) => tf.id === timeframe) || TIMEFRAMES[2];

  const stateRef = useRef({});
  stateRef.current = {
    timeframe,
    activeTimeframe,
    chartStyle,
    showEma20,
    showEma50,
    showBollinger,
    showGrid,
    showVolume,
    showPriceLine,
    logScale,
    activeTool,
    drawingsVisible,
    chartHeight,
    isLight,
  };

  useEffect(() => {
    const handleResize = () => {
      const nextH = window.innerWidth < 640 ? 440 : 540;
      setChartHeight((prev) => (prev === nextH ? prev : nextH));
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const s = stateRef.current;
    const width = container.clientWidth || 800;
    const height = isFullscreen ? Math.max(460, container.clientHeight || s.chartHeight) : s.chartHeight;
    const maxDpr = isConstrainedDevice() ? 1 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const nextW = Math.max(1, Math.floor(width * dpr));
    const nextH = Math.max(1, Math.floor(height * dpr));

    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Locked to pure black (#000000) in main theme per user instruction — do not change
    const light = s.isLight;
    ctx.fillStyle = light ? '#ffffff' : '#000000';
    ctx.fillRect(0, 0, width, height);

    const barsAll = barsRef.current;
    if (!barsAll || barsAll.length === 0) {
      ctx.restore();
      return;
    }

    const padLeft = 12;
    const padRight = width < 520 ? 68 : 78;
    const padTop = 44;
    const padBottom = 28;
    const plotW = Math.max(120, width - padLeft - padRight);
    const plotH = Math.max(120, height - padTop - padBottom);

    const count = Math.max(24, Math.min(barsAll.length, visibleCountRef.current));
    const maxOffset = Math.max(0, barsAll.length - 12);
    const offset = Math.max(0, Math.min(maxOffset, viewOffsetRef.current));
    viewOffsetRef.current = offset;

    const endIdx = barsAll.length - Math.floor(offset);
    const startIdx = Math.max(0, endIdx - count);
    const visibleBars = barsAll.slice(startIdx, endIdx);
    if (visibleBars.length === 0) {
      ctx.restore();
      return;
    }

    const ema20All = s.showEma20 ? computeEmaSeries(barsAll, 20) : null;
    const ema50All = s.showEma50 ? computeEmaSeries(barsAll, 50) : null;
    const bbAll = s.showBollinger ? computeBollingerBands(barsAll, 20, 2) : null;

    const visEma20 = ema20All ? ema20All.slice(startIdx, endIdx) : null;
    const visEma50 = ema50All ? ema50All.slice(startIdx, endIdx) : null;
    const visBbUpper = bbAll ? bbAll.upper.slice(startIdx, endIdx) : null;
    const visBbMid = bbAll ? bbAll.middle.slice(startIdx, endIdx) : null;
    const visBbLower = bbAll ? bbAll.lower.slice(startIdx, endIdx) : null;

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    let maxVol = 0;

    for (let i = 0; i < visibleBars.length; i++) {
      const b = visibleBars[i];
      if (b.low < minPrice) minPrice = b.low;
      if (b.high > maxPrice) maxPrice = b.high;
      if (b.volume > maxVol) maxVol = b.volume;
      if (visEma20 && Number.isFinite(visEma20[i])) {
        minPrice = Math.min(minPrice, visEma20[i]);
        maxPrice = Math.max(maxPrice, visEma20[i]);
      }
      if (visEma50 && Number.isFinite(visEma50[i])) {
        minPrice = Math.min(minPrice, visEma50[i]);
        maxPrice = Math.max(maxPrice, visEma50[i]);
      }
      if (visBbUpper && visBbUpper[i] !== null) {
        maxPrice = Math.max(maxPrice, visBbUpper[i]);
        minPrice = Math.min(minPrice, visBbLower[i]);
      }
    }

    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || maxPrice <= minPrice) {
      minPrice = visibleBars[visibleBars.length - 1].close - 5;
      maxPrice = visibleBars[visibleBars.length - 1].close + 5;
    }

    const toScale = (p) => (s.logScale ? Math.log(Math.max(p, 0.01)) : p);
    const fromScale = (v) => (s.logScale ? Math.exp(v) : v);

    const sMinRaw = toScale(minPrice);
    const sMaxRaw = toScale(maxPrice);
    const sPad = (sMaxRaw - sMinRaw) * 0.14 || 0.002;
    const viewMin = sMinRaw - sPad;
    const viewMax = sMaxRaw + sPad;

    const priceToY = (p) => padTop + plotH - ((toScale(p) - viewMin) / (viewMax - viewMin)) * plotH;
    const yToPrice = (y) => fromScale(viewMin + ((padTop + plotH - y) / plotH) * (viewMax - viewMin));

    const stepX = plotW / visibleBars.length;
    const barCenterX = (i) => padLeft + (i + 0.5) * stepX;
    const timeToX = (timeMs) => {
      const gIdx = timeToGlobalIndex(timeMs, barsAll, s.activeTimeframe.stepMs);
      return padLeft + (gIdx - startIdx + 0.5) * stepX;
    };

    // Gridlines & right price ticks
    ctx.font = '500 11px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'left';
    const hSteps = 6;
    ctx.lineWidth = 1;

    for (let i = 0; i <= hSteps; i++) {
      const ratio = i / hSteps;
      const y = Math.round(padTop + plotH * ratio) + 0.5;
      const priceVal = fromScale(viewMax - (viewMax - viewMin) * ratio);

      if (s.showGrid) {
        ctx.strokeStyle = light ? 'rgba(15, 23, 42, 0.065)' : 'rgba(255, 240, 220, 0.075)';
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
      }

      ctx.fillStyle = light ? '#475569' : 'rgba(255, 240, 220, 0.78)';
      ctx.fillText(priceVal.toFixed(2), padLeft + plotW + 8, y + 4);
    }

    // Time axis markers
    const vCount = width < 520 ? 4 : 6;
    const vEvery = Math.max(1, Math.floor(visibleBars.length / vCount));
    ctx.textAlign = 'center';
    for (let i = 0; i < visibleBars.length; i += vEvery) {
      const x = Math.round(barCenterX(i)) + 0.5;
      if (s.showGrid) {
        ctx.strokeStyle = light ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 240, 220, 0.055)';
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
      }
      if (x > padLeft + 26 && x < padLeft + plotW - 26) {
        ctx.fillStyle = light ? '#475569' : 'rgba(255, 240, 220, 0.78)';
        ctx.fillText(formatUtcTime(visibleBars[i].time, s.timeframe), x, padTop + plotH + 19);
      }
    }

    // Axis hairlines
    ctx.strokeStyle = light ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 240, 220, 0.20)';
    ctx.beginPath();
    ctx.moveTo(padLeft + plotW + 0.5, padTop);
    ctx.lineTo(padLeft + plotW + 0.5, padTop + plotH);
    ctx.moveTo(padLeft, padTop + plotH + 0.5);
    ctx.lineTo(padLeft + plotW, padTop + plotH + 0.5);
    ctx.stroke();

    // Volume histogram
    if (s.showVolume && maxVol > 0) {
      const volHMax = plotH * 0.16;
      const volW = Math.max(2, Math.min(9, stepX * 0.62));
      for (let i = 0; i < visibleBars.length; i++) {
        const b = visibleBars[i];
        const vh = (b.volume / maxVol) * volHMax;
        const x = barCenterX(i) - volW / 2;
        ctx.fillStyle =
          b.close >= b.open
            ? (light ? 'rgba(5, 150, 105, 0.22)' : 'rgba(16, 185, 129, 0.17)')
            : (light ? 'rgba(225, 29, 72, 0.20)' : 'rgba(244, 63, 94, 0.17)');
        ctx.fillRect(x, padTop + plotH - vh, volW, vh);
      }
    }

    // Bollinger Bands overlay
    if (visBbUpper && visBbLower) {
      ctx.save();
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < visibleBars.length; i++) {
        if (visBbUpper[i] === null) continue;
        const x = barCenterX(i);
        const y = priceToY(visBbUpper[i]);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.75)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.beginPath();
      started = false;
      for (let i = 0; i < visibleBars.length; i++) {
        if (visBbLower[i] === null) continue;
        const x = barCenterX(i);
        const y = priceToY(visBbLower[i]);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      ctx.beginPath();
      started = false;
      for (let i = 0; i < visibleBars.length; i++) {
        if (visBbMid[i] === null) continue;
        const x = barCenterX(i);
        const y = priceToY(visBbMid[i]);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Price visualization mode
    if (s.chartStyle === 'candles' || s.chartStyle === 'hollow') {
      const candleW = Math.max(2.5, Math.min(11, stepX * 0.66));
      for (let i = 0; i < visibleBars.length; i++) {
        const b = visibleBars[i];
        const x = barCenterX(i);
        const isBull = b.close >= b.open;
        const openY = priceToY(b.open);
        const closeY = priceToY(b.close);
        const highY = priceToY(b.high);
        const lowY = priceToY(b.low);
        const col = isBull ? (light ? '#059669' : '#10b981') : (light ? '#e11d48' : '#f43f5e');

        ctx.strokeStyle = isBull ? (light ? '#047857' : '#34d399') : (light ? '#be123c' : '#fb7185');
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, highY);
        ctx.lineTo(x, lowY);
        ctx.stroke();

        const bodyTop = Math.min(openY, closeY);
        const bodyH = Math.max(1.5, Math.abs(closeY - openY));
        if (s.chartStyle === 'hollow' && isBull) {
          ctx.fillStyle = light ? '#ffffff' : '#000000';
          ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);
          ctx.strokeStyle = col;
          ctx.strokeRect(x - candleW / 2, bodyTop, candleW, bodyH);
        } else {
          ctx.fillStyle = col;
          ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);
        }
      }
    } else {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < visibleBars.length; i++) {
        const x = barCenterX(i);
        const y = priceToY(visibleBars[i].close);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        s.chartStyle === 'area'
          ? (light ? '#ea580c' : '#fff0dc')
          : (light ? '#0284c7' : '#fff0dc');
      ctx.lineWidth = 2;
      ctx.stroke();

      if (s.chartStyle === 'area') {
        ctx.lineTo(barCenterX(visibleBars.length - 1), padTop + plotH);
        ctx.lineTo(barCenterX(0), padTop + plotH);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
        if (light) {
          grad.addColorStop(0, 'rgba(234, 88, 12, 0.22)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else {
          grad.addColorStop(0, 'rgba(255, 240, 220, 0.24)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.restore();
    }

    // EMA 20
    if (visEma20 && visEma20.length > 1) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < visEma20.length; i++) {
        const x = barCenterX(i);
        const y = priceToY(visEma20[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = light ? '#0284c7' : '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // EMA 50
    if (visEma50 && visEma50.length > 1) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < visEma50.length; i++) {
        const x = barCenterX(i);
        const y = priceToY(visEma50[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = light ? '#d97706' : '#e5d4bc';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // User drawings
    if (s.drawingsVisible) {
      const items = pendingShapeRef.current
        ? [...drawingsRef.current, pendingShapeRef.current]
        : drawingsRef.current;
      for (let i = 0; i < items.length; i++) {
        renderDrawingPrimitive(
          ctx,
          items[i],
          timeToX,
          priceToY,
          s.activeTimeframe.stepMs,
          padLeft,
          plotW,
          padTop,
          plotH,
          light
        );
      }
    }

    // Live price dashed line + right-axis pill (always anchored to true latest candle)
    const liveLast = barsAll[barsAll.length - 1];
    const lastY = priceToY(liveLast.close);
    const isLastBull = liveLast.close >= liveLast.open;
    const pillColor = isLastBull ? (light ? '#059669' : '#10b981') : (light ? '#e11d48' : '#f43f5e');
    const pillX = padLeft + plotW + 4;
    const pillW = padRight - 8;
    const pillH = 20;

    if (s.showPriceLine) {
      ctx.save();
      if (lastY >= padTop && lastY <= padTop + plotH) {
        ctx.strokeStyle = isLastBull ? 'rgba(16, 185, 129, 0.55)' : 'rgba(244, 63, 94, 0.55)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padLeft, Math.round(lastY) + 0.5);
        ctx.lineTo(padLeft + plotW, Math.round(lastY) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const pillY = Math.min(padTop + plotH - pillH, Math.max(padTop, lastY - pillH / 2));
      ctx.fillStyle = pillColor;
      ctx.fillRect(pillX, pillY, pillW, pillH);
      ctx.fillStyle = light ? '#ffffff' : '#030409';
      ctx.font = '600 11px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(liveLast.close.toFixed(2), pillX + pillW / 2, pillY + 14);
      ctx.restore();
    }

    // Interactive Crosshair
    const hover = hoverPosRef.current;
    if (
      hover &&
      hover.x >= padLeft &&
      hover.x <= padLeft + plotW &&
      hover.y >= padTop &&
      hover.y <= padTop + plotH
    ) {
      const idx = Math.min(visibleBars.length - 1, Math.max(0, Math.floor((hover.x - padLeft) / stepX)));
      const snapX = Math.round(barCenterX(idx)) + 0.5;
      const snapY = Math.round(hover.y) + 0.5;

      ctx.save();
      ctx.strokeStyle = light ? 'rgba(15, 23, 42, 0.30)' : 'rgba(255, 255, 255, 0.28)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(snapX, padTop);
      ctx.lineTo(snapX, padTop + plotH);
      ctx.moveTo(padLeft, snapY);
      ctx.lineTo(padLeft + plotW, snapY);
      ctx.stroke();
      ctx.setLineDash([]);

      const hPrice = yToPrice(hover.y);
      ctx.fillStyle = light ? '#0f172a' : '#fff0dc';
      ctx.fillRect(pillX, snapY - 10, pillW, 20);
      ctx.fillStyle = light ? '#f8fafc' : '#000000';
      ctx.font = '600 11px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hPrice.toFixed(2), pillX + pillW / 2, snapY + 4);

      const timeLabel = formatUtcTime(visibleBars[idx].time, s.timeframe);
      ctx.fillStyle = light ? '#0f172a' : '#fff0dc';
      ctx.fillRect(snapX - 28, padTop + plotH + 4, 56, 20);
      ctx.fillStyle = light ? '#f8fafc' : '#000000';
      ctx.fillText(timeLabel, snapX, padTop + plotH + 18);
      ctx.restore();
    }

    ctx.restore();
  }, [isFullscreen]);

  const scheduleDraw = useCallback(() => {
    if (rafDrawRef.current !== null) return;
    rafDrawRef.current = requestAnimationFrame(() => {
      rafDrawRef.current = null;
      drawChart();
    });
  }, [drawChart]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        pendingShapeRef.current = null;
        setActiveTool('crosshair');
        setActiveMenu(null);
        scheduleDraw();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (drawingsRef.current.length > 0) {
          drawingsRef.current = drawingsRef.current.slice(0, -1);
          setDrawingsCount(drawingsRef.current.length);
          scheduleDraw();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scheduleDraw]);

  // Redraw when visual controls change
  useEffect(() => {
    scheduleDraw();
  }, [
    chartStyle,
    showEma20,
    showEma50,
    showBollinger,
    showGrid,
    showVolume,
    showPriceLine,
    logScale,
    drawingsVisible,
    chartHeight,
    isFullscreen,
    isLight,
    scheduleDraw,
  ]);

  // Attach non-passive wheel zoom handler cleanly on the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e) => {
      e.preventDefault();
      const total = barsRef.current.length;
      if (total < 12) return;
      const factor = e.deltaY > 0 ? 1.12 : 0.88;
      visibleCountRef.current = Math.max(24, Math.min(total, Math.round(visibleCountRef.current * factor)));
      setActiveRangePreset(null);
      scheduleDraw();
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [scheduleDraw]);

  // Fetch historical OHLCV + open live WebSocket stream
  useEffect(() => {
    let isCancelled = false;
    let ws = null;
    let pollTimer = null;

    setStatus('connecting');

    const updateLegendFromLast = () => {
      const bars = barsRef.current;
      if (bars.length === 0) return;
      const last = bars[bars.length - 1];
      const ema20Arr = computeEmaSeries(bars, 20);
      const ema50Arr = computeEmaSeries(bars, 50);
      setLegendBar({
        ...last,
        ema20: ema20Arr[ema20Arr.length - 1],
        ema50: ema50Arr[ema50Arr.length - 1],
      });
    };

    const loadKlines = async () => {
      for (const base of REST_ENDPOINTS) {
        try {
          const url = `${base}?symbol=${ACTIVE_INSTRUMENT.streamSymbol}&interval=${activeTimeframe.interval}&limit=320`;
          const res = await fetch(url);
          if (!res.ok) continue;
          const raw = await res.json();
          if (!Array.isArray(raw) || raw.length === 0) continue;
          if (isCancelled) return true;

          barsRef.current = parseRestKlines(raw);
          setStatus('live');
          updateLegendFromLast();
          scheduleDraw();
          return true;
        } catch (err) {}
      }
      if (!isCancelled && barsRef.current.length === 0) {
        setStatus('error');
      }
      return false;
    };

    const connectWebSocket = (endpointIndex = 0) => {
      if (isCancelled || endpointIndex >= WS_ENDPOINTS.length) return;
      const wsUrl = `${WS_ENDPOINTS[endpointIndex]}/${ACTIVE_INSTRUMENT.streamSymbol.toLowerCase()}@kline_${activeTimeframe.interval}`;
      try {
        ws = new WebSocket(wsUrl);
        ws.onopen = () => {
          if (!isCancelled) setStatus('live');
        };
        ws.onmessage = (event) => {
          if (isCancelled || document.hidden) return;
          try {
            const payload = JSON.parse(event.data);
            const k = payload.k;
            if (!k) return;
            const bar = {
              time: Number(k.t),
              open: parseFloat(k.o),
              high: parseFloat(k.h),
              low: parseFloat(k.l),
              close: parseFloat(k.c),
              volume: parseFloat(k.v),
            };
            const list = barsRef.current;
            if (list.length === 0) {
              barsRef.current = [bar];
            } else if (list[list.length - 1].time === bar.time) {
              list[list.length - 1] = bar;
            } else if (bar.time > list[list.length - 1].time) {
              list.push(bar);
              if (list.length > 420) list.shift();
            }
            if (!hoverPosRef.current) {
              updateLegendFromLast();
            }
            scheduleDraw();
          } catch (e) {}
        };
        ws.onerror = () => {
          try {
            ws.close();
          } catch (e) {}
        };
        ws.onclose = () => {
          if (!isCancelled && endpointIndex + 1 < WS_ENDPOINTS.length) {
            connectWebSocket(endpointIndex + 1);
          }
        };
      } catch (e) {
        connectWebSocket(endpointIndex + 1);
      }
    };

    loadKlines().then(() => {
      if (!isCancelled) {
        connectWebSocket(0);
      }
    });

    pollTimer = setInterval(() => {
      if (!document.hidden && (!ws || ws.readyState !== WebSocket.OPEN)) {
        loadKlines();
      }
    }, 8000);

    return () => {
      isCancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (ws) {
        try {
          ws.close();
        } catch (e) {}
      }
      if (rafDrawRef.current !== null) {
        cancelAnimationFrame(rafDrawRef.current);
        rafDrawRef.current = null;
      }
    };
  }, [activeTimeframe.interval, scheduleDraw]);

  // Coordinate mapping helper synced with drawChart layout
  const pointerToChartPoint = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const barsAll = barsRef.current;
    if (!canvas || !container || barsAll.length === 0) return null;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const width = rect.width;
    const height = rect.height;

    const padLeft = 12;
    const padRight = width < 520 ? 68 : 78;
    const padTop = 44;
    const padBottom = 28;
    const plotW = Math.max(120, width - padLeft - padRight);
    const plotH = Math.max(120, height - padTop - padBottom);

    const count = Math.max(24, Math.min(barsAll.length, visibleCountRef.current));
    const offset = Math.max(0, Math.min(Math.max(0, barsAll.length - 12), viewOffsetRef.current));
    const endIdx = barsAll.length - Math.floor(offset);
    const startIdx = Math.max(0, endIdx - count);
    const visibleBars = barsAll.slice(startIdx, endIdx);

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    const ema20All = showEma20 ? computeEmaSeries(barsAll, 20).slice(startIdx, endIdx) : null;
    const ema50All = showEma50 ? computeEmaSeries(barsAll, 50).slice(startIdx, endIdx) : null;
    const bbAll = showBollinger ? computeBollingerBands(barsAll, 20, 2) : null;

    for (let i = 0; i < visibleBars.length; i++) {
      minPrice = Math.min(minPrice, visibleBars[i].low);
      maxPrice = Math.max(maxPrice, visibleBars[i].high);
      if (ema20All && Number.isFinite(ema20All[i])) {
        minPrice = Math.min(minPrice, ema20All[i]);
        maxPrice = Math.max(maxPrice, ema20All[i]);
      }
      if (ema50All && Number.isFinite(ema50All[i])) {
        minPrice = Math.min(minPrice, ema50All[i]);
        maxPrice = Math.max(maxPrice, ema50All[i]);
      }
      if (bbAll && bbAll.upper[startIdx + i] !== null) {
        maxPrice = Math.max(maxPrice, bbAll.upper[startIdx + i]);
        minPrice = Math.min(minPrice, bbAll.lower[startIdx + i]);
      }
    }

    const toScale = (p) => (logScale ? Math.log(Math.max(p, 0.01)) : p);
    const fromScale = (v) => (logScale ? Math.exp(v) : v);
    const sMin = toScale(minPrice);
    const sMax = toScale(maxPrice);
    const sPad = (sMax - sMin) * 0.14 || 0.002;
    const viewMin = sMin - sPad;
    const viewMax = sMax + sPad;

    const stepX = plotW / visibleBars.length;
    const clampedX = Math.max(padLeft, Math.min(padLeft + plotW, x));
    const clampedY = Math.max(padTop, Math.min(padTop + plotH, y));
    const relBar = (clampedX - padLeft) / stepX - 0.5;
    const globalIdx = startIdx + relBar;
    const time = globalIndexToTime(globalIdx, barsAll, activeTimeframe.stepMs);
    const price = fromScale(viewMin + ((padTop + plotH - clampedY) / plotH) * (viewMax - viewMin));

    const visIdx = Math.min(visibleBars.length - 1, Math.max(0, Math.floor((clampedX - padLeft) / stepX)));

    return { x, y, time, price, plotW, stepX, visibleBars, visIdx, startIdx, endIdx };
  }, [activeTimeframe.stepMs, logScale, showBollinger, showEma20, showEma50]);

  const handlePointerDown = (e) => {
    setActiveMenu(null);
    const pt = pointerToChartPoint(e.clientX, e.clientY);
    if (!pt) return;

    if (activeTool === 'crosshair') {
      interactionRef.current = {
        mode: 'pan',
        startClientX: e.clientX,
        startOffset: viewOffsetRef.current,
        stepX: pt.stepX,
        dragged: false,
      };
      return;
    }

    if (activeTool === 'hline') {
      drawingsRef.current = [...drawingsRef.current, { type: 'hline', price: pt.price }];
      setDrawingsCount(drawingsRef.current.length);
      setDrawingsVisible(true);
      scheduleDraw();
      return;
    }

    if (activeTool === 'brush') {
      const stroke = { type: 'brush', points: [{ time: pt.time, price: pt.price }] };
      pendingShapeRef.current = stroke;
      interactionRef.current = { mode: 'brush', startClientX: e.clientX, dragged: true };
      setDrawingsVisible(true);
      scheduleDraw();
      return;
    }

    // Two-point tools: trendline, fib, rect, measure
    if (!pendingShapeRef.current) {
      pendingShapeRef.current = {
        type: activeTool,
        p1: { time: pt.time, price: pt.price },
        p2: { time: pt.time, price: pt.price },
      };
      interactionRef.current = { mode: 'draw', startClientX: e.clientX, dragged: false };
      setDrawingsVisible(true);
    } else {
      const finalized = { ...pendingShapeRef.current, p2: { time: pt.time, price: pt.price } };
      drawingsRef.current = [...drawingsRef.current, finalized];
      pendingShapeRef.current = null;
      interactionRef.current = null;
      setDrawingsCount(drawingsRef.current.length);
    }
    scheduleDraw();
  };

  const handlePointerMove = (e) => {
    const pt = pointerToChartPoint(e.clientX, e.clientY);
    if (!pt) return;

    hoverPosRef.current = { x: pt.x, y: pt.y };

    const barsAll = barsRef.current;
    if (barsAll.length > 0 && pt.visibleBars[pt.visIdx]) {
      const ema20Slice = computeEmaSeries(barsAll, 20).slice(pt.startIdx, pt.endIdx);
      const ema50Slice = computeEmaSeries(barsAll, 50).slice(pt.startIdx, pt.endIdx);
      setLegendBar({
        ...pt.visibleBars[pt.visIdx],
        ema20: ema20Slice[pt.visIdx],
        ema50: ema50Slice[pt.visIdx],
      });
    }

    const inter = interactionRef.current;
    if (inter) {
      if (Math.abs(e.clientX - inter.startClientX) > 6) {
        inter.dragged = true;
      }
      if (inter.mode === 'pan') {
        const deltaBars = Math.round((e.clientX - inter.startClientX) / Math.max(4, inter.stepX));
        const maxOffset = Math.max(0, barsAll.length - 12);
        viewOffsetRef.current = Math.max(0, Math.min(maxOffset, inter.startOffset + deltaBars));
      } else if (inter.mode === 'brush' && pendingShapeRef.current) {
        pendingShapeRef.current.points.push({ time: pt.time, price: pt.price });
      } else if (inter.mode === 'draw' && pendingShapeRef.current) {
        pendingShapeRef.current = {
          ...pendingShapeRef.current,
          p2: { time: pt.time, price: pt.price },
        };
      }
    } else if (pendingShapeRef.current && pendingShapeRef.current.type !== 'brush') {
      pendingShapeRef.current = {
        ...pendingShapeRef.current,
        p2: { time: pt.time, price: pt.price },
      };
    }

    scheduleDraw();
  };

  const handlePointerUp = (e) => {
    const inter = interactionRef.current;
    if (!inter) return;

    if (inter.mode === 'brush' && pendingShapeRef.current) {
      if (pendingShapeRef.current.points.length > 1) {
        drawingsRef.current = [...drawingsRef.current, pendingShapeRef.current];
        setDrawingsCount(drawingsRef.current.length);
      }
      pendingShapeRef.current = null;
    } else if (inter.mode === 'draw' && inter.dragged && pendingShapeRef.current) {
      const pt = pointerToChartPoint(e.clientX, e.clientY);
      const finalized = pt
        ? { ...pendingShapeRef.current, p2: { time: pt.time, price: pt.price } }
        : pendingShapeRef.current;
      drawingsRef.current = [...drawingsRef.current, finalized];
      pendingShapeRef.current = null;
      setDrawingsCount(drawingsRef.current.length);
    }

    interactionRef.current = null;
    scheduleDraw();
  };

  const handlePointerLeave = () => {
    hoverPosRef.current = null;
    if (interactionRef.current?.mode === 'pan') {
      interactionRef.current = null;
    }
    const bars = barsRef.current;
    if (bars.length > 0) {
      const ema20Arr = computeEmaSeries(bars, 20);
      const ema50Arr = computeEmaSeries(bars, 50);
      setLegendBar({
        ...bars[bars.length - 1],
        ema20: ema20Arr[ema20Arr.length - 1],
        ema50: ema50Arr[ema50Arr.length - 1],
      });
    }
    scheduleDraw();
  };

  const handleZoomStep = (factor) => {
    const total = barsRef.current.length || 140;
    visibleCountRef.current = Math.max(24, Math.min(total, Math.round(visibleCountRef.current * factor)));
    setActiveRangePreset(null);
    scheduleDraw();
  };

  const handleResetView = () => {
    viewOffsetRef.current = 0;
    visibleCountRef.current = 96;
    setActiveRangePreset(null);
    scheduleDraw();
  };

  const handleApplyRangePreset = (preset) => {
    setActiveRangePreset(preset.id);
    viewOffsetRef.current = 0;
    visibleCountRef.current = preset.count;
    if (timeframe !== preset.timeframe) {
      setTimeframe(preset.timeframe);
    } else {
      scheduleDraw();
    }
  };

  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `qypulse-xauusd-${timeframe}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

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

  const handleUndoDrawing = () => {
    if (pendingShapeRef.current) {
      pendingShapeRef.current = null;
      scheduleDraw();
      return;
    }
    if (drawingsRef.current.length === 0) return;
    drawingsRef.current = drawingsRef.current.slice(0, -1);
    setDrawingsCount(drawingsRef.current.length);
    scheduleDraw();
  };

  const handleClearDrawings = () => {
    pendingShapeRef.current = null;
    drawingsRef.current = [];
    setDrawingsCount(0);
    scheduleDraw();
  };

  const isLegendBull = legendBar ? legendBar.close >= legendBar.open : true;
  const activeStyleLabel = CHART_STYLES.find((c) => c.id === chartStyle)?.label || 'Candles';
  const activeIndicatorCount = (showEma20 ? 1 : 0) + (showEma50 ? 1 : 0) + (showBollinger ? 1 : 0);

  return (
    <section className="py-20 bg-[#07090e] border-t border-b border-white/10 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <Reveal className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 mb-8">
          <div>
            <div className="liquid-pill inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-3">
              <span className="h-2 w-2 rounded-full bg-[#FF6B00] live-dot-subtle" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#FF9D42] font-bold">
                LIVE MARKET CHARTS // REAL-TIME STREAM
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight leading-tight">
              Real-Time <span className="text-gradient-orange">Institutional Feeds</span>
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-2xl font-light">
              Live streaming Gold / USD (XAUUSD) candlestick and price feed directly from global market exchanges in real time.
            </p>
          </div>

          <div className="liquid-pill flex items-center gap-3 rounded-full px-4 py-2.5 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 live-dot-subtle" />
              <span className="text-slate-300 font-semibold">LIVE MARKET FEED</span>
            </div>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-400 font-bold">REAL-TIME STREAM</span>
          </div>
        </Reveal>

        {/* Active Instrument Card (XAUUSD Only) */}
        <Reveal delay={70} className="mb-6">
          <div className="glass-card-orange w-full sm:w-64 p-3.5 rounded-2xl text-left relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#FF6B00] to-[#FF9D42]" />
            <div className="flex items-center justify-between mb-1">
              <span className="font-heading font-black text-white text-sm tracking-wide">
                {ACTIVE_INSTRUMENT.symbol}
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300">
                {ACTIVE_INSTRUMENT.tag}
              </span>
            </div>
            <div className="text-xs text-slate-400 truncate mb-1.5 font-light">{ACTIVE_INSTRUMENT.name}</div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-slate-400">{ACTIVE_INSTRUMENT.feed}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#FF9D42]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 live-dot-subtle" />
                LIVE
              </span>
            </div>
          </div>
        </Reveal>

        {/* Watermark-Free Trading Terminal Shell */}
        <div
          ref={shellRef}
          className="liquid-panel rounded-3xl overflow-hidden flex flex-col bg-[#06080d]"
        >
          {/* Outer Header Controls */}
          <div className="p-4 sm:p-5 border-b border-white/[0.09] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#090c13]/95">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  {ACTIVE_INSTRUMENT.name} // {ACTIVE_INSTRUMENT.tag}
                </div>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <span className="text-xl sm:text-2xl font-black font-heading text-white tracking-wide">
                    {ACTIVE_INSTRUMENT.symbol}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-400 border border-emerald-400/30 shadow-[inset_0_1px_0_rgba(167,243,208,0.18)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 live-dot-subtle" />
                    {status === 'live' ? 'LIVE SPOT FEED' : 'SYNCING FEED'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto justify-end">
              <div className="liquid-tray flex items-center p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setChartStyle('candles')}
                  className={`px-3.5 py-1 rounded-full text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                    chartStyle === 'candles' || chartStyle === 'hollow'
                      ? 'bg-[#FF6B00] text-black font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Candlestick View"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Candles</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartStyle('area')}
                  className={`px-3.5 py-1 rounded-full text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                    chartStyle === 'area' || chartStyle === 'line'
                      ? 'bg-[#FF6B00] text-black font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Area Curve View"
                >
                  <LineChart className="w-3.5 h-3.5" />
                  <span>Area</span>
                </button>
              </div>

              <div className="liquid-tray flex items-center p-1 rounded-full">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => {
                      setActiveRangePreset(null);
                      setTimeframe(tf.id);
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-mono uppercase font-bold transition-colors cursor-pointer ${
                      timeframe === tf.id
                        ? 'bg-white/15 text-[#FF9D42] border border-[#FF6B00]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowEma20(!showEma20)}
                className={`px-3 py-1.5 rounded-full border text-[11px] font-mono transition-colors cursor-pointer ${
                  showEma20
                    ? 'border-cyan-400/45 bg-cyan-500/12 text-cyan-300 shadow-[inset_0_1px_0_rgba(186,230,253,0.2)]'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                }`}
              >
                EMA 20
              </button>
            </div>
          </div>

          {/* Inner Terminal Top Toolbar (Chart Styles, Indicators, Zoom, Settings, Snapshot, Fullscreen) */}
          <div className="px-3 py-2 border-b border-white/[0.08] bg-[#090c14] flex flex-wrap items-center justify-between gap-2 relative z-20">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Chart Style Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setActiveMenu(activeMenu === 'style' ? null : 'style')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-200 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] cursor-pointer"
                  title="Chart Style"
                >
                  <CandlestickChart className="w-3.5 h-3.5 text-[#FF9D42]" />
                  <span>{activeStyleLabel}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
                {activeMenu === 'style' && (
                  <div className="absolute left-0 mt-1.5 w-44 rounded-xl bg-[#0d111a] border border-white/15 shadow-2xl p-1 z-30">
                    {CHART_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setChartStyle(opt.id);
                          setActiveMenu(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                          chartStyle === opt.id
                            ? 'bg-[#FF6B00]/20 text-[#FF9D42] font-bold'
                            : 'text-slate-300 hover:bg-white/[0.06]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Indicators Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setActiveMenu(activeMenu === 'indicators' ? null : 'indicators')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-200 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] cursor-pointer"
                  title="Indicators & Studies"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Indicators ({activeIndicatorCount})</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
                {activeMenu === 'indicators' && (
                  <div className="absolute left-0 mt-1.5 w-56 rounded-xl bg-[#0d111a] border border-white/15 shadow-2xl p-2 z-30 space-y-1">
                    <button
                      type="button"
                      onClick={() => setShowEma20(!showEma20)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span>EMA (20)</span>
                      <span className={showEma20 ? 'text-cyan-400 font-bold' : 'text-slate-500'}>
                        {showEma20 ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEma50(!showEma50)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span>EMA (50)</span>
                      <span className={showEma50 ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                        {showEma50 ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBollinger(!showBollinger)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span>Bollinger Bands (20,2)</span>
                      <span className={showBollinger ? 'text-violet-400 font-bold' : 'text-slate-500'}>
                        {showBollinger ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {activeTool !== 'crosshair' && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#FF6B00]/15 border border-[#FF6B00]/35 text-[#FF9D42]">
                  {DRAWING_TOOLS.find((t) => t.id === activeTool)?.label} (Esc to exit)
                </span>
              )}
            </div>

            {/* Right-side Chart Utilities */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleZoomStep(0.8)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomStep(1.25)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                title="Reset Chart View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Settings Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setActiveMenu(activeMenu === 'settings' ? null : 'settings')}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                  title="Chart Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
                {activeMenu === 'settings' && (
                  <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-[#0d111a] border border-white/15 shadow-2xl p-2 z-30 space-y-1">
                    <button
                      type="button"
                      onClick={() => setShowGrid(!showGrid)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span>Grid Lines</span>
                      <span className={showGrid ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                        {showGrid ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVolume(!showVolume)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span>Volume Bars</span>
                      <span className={showVolume ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                        {showVolume ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPriceLine(!showPriceLine)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span>Live Price Line</span>
                      <span className={showPriceLine ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                        {showPriceLine ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSnapshot}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                title="Save Snapshot (PNG)"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Chart'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Main Workspace: Left Drawing Toolbar + Live Canvas Plot */}
          <div className={`flex bg-[#06080d] ${isFullscreen ? 'flex-1 min-h-0' : ''}`}>
            {/* Left Vertical Drawing Toolbar */}
            <div className="w-11 shrink-0 border-r border-white/[0.08] bg-[#080b12] py-2 flex flex-col items-center justify-between select-none">
              <div className="flex flex-col items-center gap-1">
                {DRAWING_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  const active = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        pendingShapeRef.current = null;
                        setActiveTool(tool.id);
                      }}
                      title={tool.label}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF6B00]/20 text-[#FF9D42] border border-[#FF6B00]/50'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.07]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col items-center gap-1 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setDrawingsVisible(!drawingsVisible)}
                  title={drawingsVisible ? 'Hide Drawings' : 'Show Drawings'}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    !drawingsVisible
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  {drawingsVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleUndoDrawing}
                  title="Undo Last Drawing (Ctrl+Z)"
                  disabled={drawingsCount === 0}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.07] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClearDrawings}
                  title="Clear All Drawings"
                  disabled={drawingsCount === 0}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Canvas Viewport */}
            <div
              ref={containerRef}
              className="relative flex-1 min-w-0 bg-[#06080d]"
              style={{ height: isFullscreen ? '100%' : `${chartHeight}px` }}
            >
              {/* Top-left OHLC & Indicator Readout */}
              {legendBar && (
                <div className="pointer-events-none absolute top-2.5 left-3 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] bg-[#06080d]/85 px-2.5 py-1 rounded-lg border border-white/[0.07]">
                  <span className="font-bold text-white">
                    XAU/USD &bull; {activeTimeframe.label}
                  </span>
                  <span className="text-slate-400">
                    O <span className={isLegendBull ? 'text-emerald-400' : 'text-rose-400'}>{legendBar.open.toFixed(2)}</span>
                  </span>
                  <span className="text-slate-400">
                    H <span className={isLegendBull ? 'text-emerald-400' : 'text-rose-400'}>{legendBar.high.toFixed(2)}</span>
                  </span>
                  <span className="text-slate-400">
                    L <span className={isLegendBull ? 'text-emerald-400' : 'text-rose-400'}>{legendBar.low.toFixed(2)}</span>
                  </span>
                  <span className="text-slate-400">
                    C <span className={isLegendBull ? 'text-emerald-400' : 'text-rose-400'}>{legendBar.close.toFixed(2)}</span>
                  </span>
                  {showEma20 && Number.isFinite(legendBar.ema20) && (
                    <span className="text-cyan-400">EMA20 {legendBar.ema20.toFixed(2)}</span>
                  )}
                  {showEma50 && Number.isFinite(legendBar.ema50) && (
                    <span className="text-amber-400">EMA50 {legendBar.ema50.toFixed(2)}</span>
                  )}
                </div>
              )}

              {status === 'connecting' && barsRef.current.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-slate-400">
                  Connecting live Gold / USD (XAUUSD) exchange stream...
                </div>
              )}

              {status === 'error' && barsRef.current.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-rose-400">
                  Live market feed unavailable. Check internet connection.
                </div>
              )}

              <canvas
                ref={canvasRef}
                onMouseDown={handlePointerDown}
                onMouseMove={handlePointerMove}
                onMouseUp={handlePointerUp}
                onMouseLeave={handlePointerLeave}
                onDoubleClick={handleResetView}
                className={`block w-full h-full ${
                  activeTool === 'crosshair' ? 'cursor-crosshair' : 'cursor-cell'
                }`}
                aria-label="Real-time interactive XAUUSD Gold candlestick chart"
              />
            </div>
          </div>

          {/* Bottom Date Range & Scale Bar */}
          <div className="px-3 py-1.5 border-t border-white/[0.08] bg-[#090c14] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {RANGE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyRangePreset(preset)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                    activeRangePreset === preset.id
                      ? 'bg-[#FF6B00]/20 text-[#FF9D42] font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <UtcClock />
              <div className="flex items-center gap-1 border-l border-white/10 pl-3">
                <button
                  type="button"
                  onClick={() => setLogScale(!logScale)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                    logScale
                      ? 'bg-[#FF6B00]/20 text-[#FF9D42] font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Toggle Logarithmic Price Scale"
                >
                  log
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="px-2 py-0.5 rounded text-[11px] font-mono text-[#FF9D42] hover:bg-[#FF6B00]/15 cursor-pointer"
                  title="Auto-fit & Jump to Live Edge"
                >
                  auto
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
