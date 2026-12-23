import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const BAR_SPACING = 28;
const SCROLL_SPEED_PX_PER_SEC = 12;
const BASE_PRICE = 3628.4;

function isConstrainedDevice() {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  return saveData || cores <= 4 || memory <= 4;
}

/**
 * Generates the next smooth OHLC bar seeded from the previous close.
 */
function createNextCandle(prevClose, index) {
  const macroWave = Math.sin(index * 0.13) * 1.9 + Math.cos(index * 0.05) * 1.1;
  const meanReversion = (BASE_PRICE + macroWave - prevClose) * 0.18;
  const impulse = (Math.sin(index * 1.67) * 0.68 + Math.cos(index * 2.83) * 0.44) * 1.35;

  const open = prevClose;
  const close = open + meanReversion + impulse;
  const body = Math.abs(close - open);
  const wickUp = 0.5 + ((Math.sin(index * 3.11) + 1) * 0.5) * (0.95 + body * 0.35);
  const wickDown = 0.5 + ((Math.cos(index * 2.37) + 1) * 0.5) * (0.95 + body * 0.35);

  return {
    index,
    open,
    close,
    high: Math.max(open, close) + wickUp,
    low: Math.min(open, close) - wickDown,
    volume: 0.22 + ((Math.sin(index * 1.29) + 1) * 0.5) * 0.62 + Math.min(0.4, body * 0.16),
  };
}

function buildInitialSeries(count) {
  const bars = [];
  let prevClose = BASE_PRICE;
  for (let i = 0; i < count; i++) {
    const bar = createNextCandle(prevClose, i);
    bars.push(bar);
    prevClose = bar.close;
  }
  return bars;
}

function getLiveBarSnapshot(bar, progress, timeSec) {
  const ease = progress < 1 ? progress : 1;
  const microOsc = Math.sin(progress * Math.PI) * Math.sin(timeSec * 1.9) * 0.42;
  const close = bar.open + (bar.close - bar.open) * ease + microOsc;
  const high = Math.max(bar.open, close, bar.open + (bar.high - bar.open) * Math.min(1, ease * 1.15));
  const low = Math.min(bar.open, close, bar.open + (bar.low - bar.open) * Math.min(1, ease * 1.15));
  return { open: bar.open, close, high, low, volume: bar.volume * (0.3 + 0.7 * ease) };
}

function traceSmoothCurve(ctx, points) {
  if (points.length < 2) return;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) * 0.5;
    const midY = (points[i].y + points[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

/**
 * Cool minimalist institutional trading terminal hero background.
 * Uses a restrained monochrome-slate & ice-blue palette, spacious OHLC bars,
 * a single fluid trend curve, and crisp hairline coordinates.
 */
export default function InstitutionalHeroCanvas() {
  const canvasRef = useRef(null);
  const { isLight, isHunter, isFirmament } = useTheme();
  const isLightRef = useRef(isLight);
  const isHunterRef = useRef(isHunter);
  const isFirmamentRef = useRef(isFirmament);
  const rebuildRef = useRef(null);

  useEffect(() => {
    isLightRef.current = isLight;
    isHunterRef.current = isHunter;
    isFirmamentRef.current = isFirmament;
    if (rebuildRef.current) rebuildRef.current();
  }, [isLight, isHunter, isFirmament]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const lowSpec = isConstrainedDevice();
    const maxDpr = lowSpec ? 1 : 1.5;
    const frameIntervalMs = lowSpec ? 38 : 28;

    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || 680;
    let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    // Pre-rendered static backdrop + cached EMA gradient (avoids per-frame gradient allocations)
    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d', { alpha: false });
    let cachedAreaGrad = null;

    // Reusable coordinate buffers to avoid per-frame object allocations
    const emaPoints = [];
    const basePoints = [];

    const visibleBarCapacity = Math.ceil(width / BAR_SPACING) + 14;
    const bars = buildInitialSeries(Math.max(64, visibleBarCapacity));
    let nextBarIndex = bars.length;
    let scrollOffsetPx = 0;

    let smoothViewMin = null;
    let smoothViewMax = null;

    let mouseNormX = 0;
    let mouseNormY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const handleMouseMove = (e) => {
      mouseNormX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseNormY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    if (!lowSpec) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    let animId = null;
    let isInViewport = true;
    let lastTimestamp = performance.now();
    let lastDrawTime = 0;

    const rebuildCachedLayers = () => {
      const nextW = Math.max(1, Math.floor(width * dpr));
      const nextH = Math.max(1, Math.floor(height * dpr));
      if (bgCtx) {
        if (bgCanvas.width !== nextW || bgCanvas.height !== nextH) {
          bgCanvas.width = nextW;
          bgCanvas.height = nextH;
        }
        bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const light = isLightRef.current;
        const hunter = isHunterRef.current;
        const firmament = isFirmamentRef.current;
        bgCtx.fillStyle = light ? '#f2f4f8' : (hunter ? '#355e3b' : (firmament ? '#0a0f23' : '#32151b'));
        bgCtx.fillRect(0, 0, width, height);

        const coolWash = bgCtx.createRadialGradient(
          width * 0.5,
          height * 0.14,
          10,
          width * 0.5,
          height * 0.4,
          Math.max(width, height) * 0.75
        );
        if (light) {
          coolWash.addColorStop(0, 'rgba(2, 132, 199, 0.065)');
          coolWash.addColorStop(0.48, 'rgba(203, 213, 225, 0.22)');
          coolWash.addColorStop(1, 'rgba(242, 244, 248, 0)');
        } else if (hunter) {
          coolWash.addColorStop(0, 'rgba(0, 140, 134, 0.20)');
          coolWash.addColorStop(0.45, 'rgba(16, 27, 53, 0.22)');
          coolWash.addColorStop(1, 'rgba(53, 94, 59, 0)');
        } else if (firmament) {
          coolWash.addColorStop(0, 'rgba(147, 197, 253, 0.085)');
          coolWash.addColorStop(0.45, 'rgba(30, 58, 138, 0.16)');
          coolWash.addColorStop(1, 'rgba(10, 15, 35, 0)');
        } else {
          coolWash.addColorStop(0, 'rgba(75, 51, 67, 0.28)');
          coolWash.addColorStop(0.45, 'rgba(75, 51, 67, 0.12)');
          coolWash.addColorStop(1, 'rgba(50, 21, 27, 0)');
        }
        bgCtx.fillStyle = coolWash;
        bgCtx.fillRect(0, 0, width, height);
      }

      const cTop = height * 0.18;
      const cBottom = height * 0.87;
      cachedAreaGrad = ctx.createLinearGradient(0, cTop, 0, cBottom);
      if (isLightRef.current) {
        cachedAreaGrad.addColorStop(0, 'rgba(2, 132, 199, 0.10)');
        cachedAreaGrad.addColorStop(0.65, 'rgba(2, 132, 199, 0.02)');
        cachedAreaGrad.addColorStop(1, 'rgba(242, 244, 248, 0)');
      } else if (isHunterRef.current) {
        cachedAreaGrad.addColorStop(0, 'rgba(0, 140, 134, 0.24)');
        cachedAreaGrad.addColorStop(0.65, 'rgba(0, 140, 134, 0.06)');
        cachedAreaGrad.addColorStop(1, 'rgba(53, 94, 59, 0)');
      } else if (isFirmamentRef.current) {
        cachedAreaGrad.addColorStop(0, 'rgba(147, 197, 253, 0.14)');
        cachedAreaGrad.addColorStop(0.65, 'rgba(147, 197, 253, 0.03)');
        cachedAreaGrad.addColorStop(1, 'rgba(10, 15, 35, 0)');
      } else {
        cachedAreaGrad.addColorStop(0, 'rgba(75, 51, 67, 0.34)');
        cachedAreaGrad.addColorStop(0.65, 'rgba(75, 51, 67, 0.10)');
        cachedAreaGrad.addColorStop(1, 'rgba(50, 21, 27, 0)');
      }
    };
    rebuildRef.current = rebuildCachedLayers;

    const syncCanvasSize = () => {
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || 680;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.max(1, Math.floor(width * dpr));
      const nextH = Math.max(1, Math.floor(height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      rebuildCachedLayers();
    };
    syncCanvasSize();

    const drawFrame = (now) => {
      animId = null;
      if (!isInViewport || document.hidden) return;

      if (lastDrawTime !== 0 && now - lastDrawTime < frameIntervalMs) {
        animId = requestAnimationFrame(drawFrame);
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.06, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      scrollOffsetPx += SCROLL_SPEED_PX_PER_SEC * dt;
      while (scrollOffsetPx >= BAR_SPACING) {
        scrollOffsetPx -= BAR_SPACING;
        bars.shift();
        const lastBar = bars[bars.length - 1];
        bars.push(createNextCandle(lastBar.close, nextBarIndex++));
      }

      const needed = Math.ceil(width / BAR_SPACING) + 14;
      while (bars.length < needed) {
        const lastBar = bars[bars.length - 1];
        bars.push(createNextCandle(lastBar.close, nextBarIndex++));
      }

      if (!lowSpec) {
        smoothMouseX += (mouseNormX - smoothMouseX) * 0.035;
        smoothMouseY += (mouseNormY - smoothMouseY) * 0.035;
      }

      const timeSec = now * 0.001;
      const parallaxX = lowSpec ? 0 : smoothMouseX * 6;
      const parallaxY = lowSpec ? 0 : smoothMouseY * 3;
      const leadProgress = Math.min(1, Math.max(0, scrollOffsetPx / BAR_SPACING));

      ctx.save();
      ctx.scale(dpr, dpr);

      const light = isLightRef.current;
      const hunter = isHunterRef.current;
      const firmament = isFirmamentRef.current;

      // 1. Blit cached backdrop & radial wash
      if (bgCtx) {
        ctx.drawImage(bgCanvas, 0, 0, width, height);
      } else {
        ctx.fillStyle = light ? '#f2f4f8' : (hunter ? '#355e3b' : (firmament ? '#0a0f23' : '#32151b'));
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Sparse architectural grid (single batched stroke)
      const gridStepX = BAR_SPACING * 5;
      const gridOffsetX = (scrollOffsetPx + nextBarIndex * BAR_SPACING) % gridStepX;

      ctx.lineWidth = 1;
      ctx.strokeStyle = light ? 'rgba(15, 23, 42, 0.055)' : 'rgba(255, 240, 220, 0.065)';
      ctx.beginPath();
      for (let gx = -gridOffsetX + (parallaxX % gridStepX); gx < width; gx += gridStepX) {
        const rx = Math.round(gx) + 0.5;
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx, height);
      }
      ctx.stroke();

      const chartTop = height * 0.18 + parallaxY;
      const chartBottom = height * 0.87 + parallaxY;
      const chartSpan = Math.max(120, chartBottom - chartTop);

      // 3. Price domain calculation with smooth vertical lerping
      const rightAnchorX = width * 0.94;
      const leadIdx = bars.length - 5;
      const getBarX = (idx) =>
        rightAnchorX - (leadIdx - idx) * BAR_SPACING - scrollOffsetPx + parallaxX;

      const leadSnap = getLiveBarSnapshot(bars[leadIdx], leadProgress, timeSec);

      let minPrice = Infinity;
      let maxPrice = -Infinity;
      for (let i = 0; i <= leadIdx; i++) {
        const x = getBarX(i);
        if (x < -BAR_SPACING * 2 || x > width + BAR_SPACING * 2) continue;
        const b = i === leadIdx ? leadSnap : bars[i];
        if (b.low < minPrice) minPrice = b.low;
        if (b.high > maxPrice) maxPrice = b.high;
      }

      if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || maxPrice <= minPrice) {
        minPrice = BASE_PRICE - 5;
        maxPrice = BASE_PRICE + 5;
      }

      const pad = (maxPrice - minPrice) * 0.22;
      const targetMin = minPrice - pad;
      const targetMax = maxPrice + pad;

      if (smoothViewMin === null || smoothViewMax === null) {
        smoothViewMin = targetMin;
        smoothViewMax = targetMax;
      } else {
        smoothViewMin += (targetMin - smoothViewMin) * 0.045;
        smoothViewMax += (targetMax - smoothViewMax) * 0.045;
      }

      const viewMin = smoothViewMin;
      const viewMax = smoothViewMax;
      const priceToY = (p) => chartBottom - ((p - viewMin) / (viewMax - viewMin)) * chartSpan;

      // 4. Minimal horizontal coordinate levels (single batched stroke)
      const ladderSteps = 3;
      ctx.strokeStyle = light ? 'rgba(15, 23, 42, 0.065)' : 'rgba(255, 240, 220, 0.075)';
      ctx.beginPath();
      for (let s = 0; s <= ladderSteps; s++) {
        const ratio = s / ladderSteps;
        const y = Math.round(chartTop + chartSpan * ratio) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 5. Compute primary EMA trend & subtle VWAP baseline into reused point buffers
      const pointCount = leadIdx + 1;
      emaPoints.length = pointCount;
      basePoints.length = pointCount;
      let ema = bars[0].close;
      const emaAlpha = 2 / (14 + 1);
      let vwapSum = 0;
      let volSum = 0;

      for (let i = 0; i <= leadIdx; i++) {
        const b = i === leadIdx ? leadSnap : bars[i];
        ema = i === 0 ? b.close : b.close * emaAlpha + ema * (1 - emaAlpha);

        const typical = (b.high + b.low + b.close) / 3;
        vwapSum += typical * b.volume;
        volSum += b.volume;
        const vwapVal = vwapSum / Math.max(0.001, volSum);

        const x = getBarX(i);
        const emaY = priceToY(ema);
        const baseY = priceToY(vwapVal * 0.35 + ema * 0.65);

        if (emaPoints[i]) {
          emaPoints[i].x = x;
          emaPoints[i].y = emaY;
        } else {
          emaPoints[i] = { x, y: emaY };
        }

        if (basePoints[i]) {
          basePoints[i].x = x;
          basePoints[i].y = baseY;
        } else {
          basePoints[i] = { x, y: baseY };
        }
      }

      // 6. Quiet monochrome bottom volume ticks (batched into 2 fill passes)
      const volBaseY = height * 0.94;
      const volMaxH = height * 0.075;
      ctx.fillStyle = light ? 'rgba(2, 132, 199, 0.13)' : 'rgba(255, 240, 220, 0.12)';
      for (let i = 0; i <= leadIdx; i++) {
        const x = getBarX(i);
        if (x < -BAR_SPACING || x > width + BAR_SPACING) continue;
        const b = i === leadIdx ? leadSnap : bars[i];
        if (b.close >= b.open) {
          const vH = b.volume * volMaxH;
          ctx.fillRect(x - 2.5, volBaseY - vH, 5, vH);
        }
      }
      ctx.fillStyle = light
        ? 'rgba(100, 116, 139, 0.10)'
        : (hunter ? 'rgba(0, 140, 134, 0.28)' : 'rgba(75, 51, 67, 0.38)');
      for (let i = 0; i <= leadIdx; i++) {
        const x = getBarX(i);
        if (x < -BAR_SPACING || x > width + BAR_SPACING) continue;
        const b = i === leadIdx ? leadSnap : bars[i];
        if (b.close < b.open) {
          const vH = b.volume * volMaxH;
          ctx.fillRect(x - 2.5, volBaseY - vH, 5, vH);
        }
      }

      // 7. Cool minimalist candlesticks — batch full-opacity bars to eliminate ~90% of draw calls & string GC
      const candleWidth = 5;
      ctx.lineWidth = 1;

      // Batch full-opacity bullish wicks
      ctx.strokeStyle = light ? 'rgba(2, 132, 199, 0.42)' : 'rgba(255, 240, 220, 0.38)';
      ctx.beginPath();
      for (let i = 0; i < leadIdx; i++) {
        const x = getBarX(i);
        if (x < 140 || x > width + BAR_SPACING) continue;
        const b = bars[i];
        if (b.close >= b.open) {
          ctx.moveTo(x, priceToY(b.high));
          ctx.lineTo(x, priceToY(b.low));
        }
      }
      ctx.stroke();

      // Batch full-opacity bearish wicks
      ctx.strokeStyle = light
        ? 'rgba(100, 116, 139, 0.32)'
        : (hunter ? 'rgba(0, 140, 134, 0.50)' : 'rgba(75, 51, 67, 0.62)');
      ctx.beginPath();
      for (let i = 0; i < leadIdx; i++) {
        const x = getBarX(i);
        if (x < 140 || x > width + BAR_SPACING) continue;
        const b = bars[i];
        if (b.close < b.open) {
          ctx.moveTo(x, priceToY(b.high));
          ctx.lineTo(x, priceToY(b.low));
        }
      }
      ctx.stroke();

      // Batch full-opacity bullish bodies
      ctx.fillStyle = light ? 'rgba(2, 132, 199, 0.28)' : 'rgba(255, 240, 220, 0.24)';
      for (let i = 0; i < leadIdx; i++) {
        const x = getBarX(i);
        if (x < 140 || x > width + BAR_SPACING) continue;
        const b = bars[i];
        if (b.close >= b.open) {
          const openY = priceToY(b.open);
          const closeY = priceToY(b.close);
          ctx.fillRect(x - candleWidth / 2, Math.min(openY, closeY), candleWidth, Math.max(2, Math.abs(closeY - openY)));
        }
      }

      // Batch full-opacity bearish bodies
      ctx.fillStyle = light
        ? 'rgba(100, 116, 139, 0.18)'
        : (hunter ? 'rgba(16, 27, 53, 0.36)' : 'rgba(75, 51, 67, 0.44)');
      for (let i = 0; i < leadIdx; i++) {
        const x = getBarX(i);
        if (x < 140 || x > width + BAR_SPACING) continue;
        const b = bars[i];
        if (b.close < b.open) {
          const openY = priceToY(b.open);
          const closeY = priceToY(b.close);
          ctx.fillRect(x - candleWidth / 2, Math.min(openY, closeY), candleWidth, Math.max(2, Math.abs(closeY - openY)));
        }
      }

      // Left-edge faded bars + active lead candle (~5 bars total)
      for (let i = 0; i <= leadIdx; i++) {
        const x = getBarX(i);
        const isLead = i === leadIdx;
        if (!isLead && (x < -BAR_SPACING || x >= 140)) continue;

        const b = isLead ? leadSnap : bars[i];
        const isBull = b.close >= b.open;
        const openY = priceToY(b.open);
        const closeY = priceToY(b.close);
        const highY = priceToY(b.high);
        const lowY = priceToY(b.low);

        const bodyTop = Math.min(openY, closeY);
        const bodyH = Math.max(2, Math.abs(closeY - openY));

        const edgeFade = Math.min(1, Math.max(0, (x + 20) / 160));
        const activeBoost = isLead ? 1.55 : 1;
        const wickAlpha = Math.min(0.78, (isBull ? 0.38 : 0.55) * edgeFade * activeBoost);
        const bodyAlpha = Math.min(0.65, (isBull ? 0.24 : 0.42) * edgeFade * activeBoost);

        ctx.strokeStyle = isBull
          ? (light ? `rgba(2, 132, 199, ${wickAlpha})` : `rgba(255, 240, 220, ${wickAlpha})`)
          : (light ? `rgba(100, 116, 139, ${wickAlpha})` : `rgba(75, 51, 67, ${wickAlpha})`);
        ctx.beginPath();
        ctx.moveTo(x, highY);
        ctx.lineTo(x, lowY);
        ctx.stroke();

        ctx.fillStyle = isBull
          ? (light ? `rgba(2, 132, 199, ${bodyAlpha})` : `rgba(255, 240, 220, ${bodyAlpha})`)
          : (light ? `rgba(100, 116, 139, ${bodyAlpha})` : `rgba(75, 51, 67, ${bodyAlpha})`);
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyH);
      }

      // 8. Quiet dashed equilibrium line
      if (basePoints.length > 2) {
        ctx.save();
        ctx.beginPath();
        traceSmoothCurve(ctx, basePoints);
        ctx.strokeStyle = light ? 'rgba(100, 116, 139, 0.28)' : 'rgba(255, 240, 220, 0.22)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.restore();
      }

      // 9. Sleek primary trend curve + whisper-soft gradient wash
      if (emaPoints.length > 2) {
        ctx.save();
        ctx.beginPath();
        traceSmoothCurve(ctx, emaPoints);
        ctx.strokeStyle = light ? 'rgba(2, 132, 199, 0.58)' : 'rgba(255, 240, 220, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const lastPt = emaPoints[emaPoints.length - 1];
        const firstPt = emaPoints[0];
        ctx.lineTo(lastPt.x, chartBottom);
        ctx.lineTo(firstPt.x, chartBottom);
        ctx.closePath();
        ctx.fillStyle = cachedAreaGrad || (light ? 'rgba(2, 132, 199, 0.06)' : 'rgba(255, 240, 220, 0.06)');
        ctx.fill();
        ctx.restore();
      }

      // 10. Minimal leading price reference line & node
      const liveX = getBarX(leadIdx);
      const liveY = priceToY(leadSnap.close);

      ctx.save();
      ctx.strokeStyle = light ? 'rgba(2, 132, 199, 0.34)' : 'rgba(255, 240, 220, 0.32)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.moveTo(0, liveY);
      ctx.lineTo(width, liveY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = light ? 'rgba(2, 132, 199, 0.18)' : 'rgba(255, 240, 220, 0.22)';
      ctx.beginPath();
      ctx.arc(liveX, liveY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = light ? 'rgba(2, 132, 199, 0.92)' : 'rgba(255, 240, 220, 0.95)';
      ctx.beginPath();
      ctx.arc(liveX, liveY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
      if (isInViewport && !document.hidden) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (animId === null && isInViewport && !document.hidden) {
        lastTimestamp = performance.now();
        lastDrawTime = 0;
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    let resizeObserver = null;
    const handleResize = () => {
      syncCanvasSize();
      if (isInViewport && !document.hidden) {
        lastDrawTime = 0;
      }
    };
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', handleResize);
    }

    let visibilityObserver = null;
    if (typeof IntersectionObserver !== 'undefined' && canvas.parentElement) {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewport = entry.isIntersecting;
          if (isInViewport) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );
      visibilityObserver.observe(canvas.parentElement);
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (!lowSpec) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
      if (visibilityObserver) {
        visibilityObserver.disconnect();
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', handleResize);
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0">
      <canvas ref={canvasRef} className="block w-full h-full" aria-hidden="true" />

      {/* Center Readability Scrim: keeps Hero headline and telemetry crisp */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 54% 50% at 50% 42%, rgba(242, 244, 248, 0.78) 0%, rgba(242, 244, 248, 0.36) 58%, rgba(242, 244, 248, 0) 100%)'
            : isHunter
            ? 'radial-gradient(ellipse 54% 50% at 50% 42%, rgba(53, 94, 59, 0.72) 0%, rgba(53, 94, 59, 0.32) 58%, rgba(53, 94, 59, 0) 100%)'
            : isFirmament
            ? 'radial-gradient(ellipse 54% 50% at 50% 42%, rgba(10, 15, 35, 0.72) 0%, rgba(10, 15, 35, 0.32) 58%, rgba(10, 15, 35, 0) 100%)'
            : 'radial-gradient(ellipse 54% 50% at 50% 42%, rgba(50, 21, 27, 0.72) 0%, rgba(50, 21, 27, 0.32) 58%, rgba(50, 21, 27, 0) 100%)',
        }}
      />

      {/* Seamless Top & Bottom Edge Blends into #07090e */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#07090e] to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#07090e] to-transparent pointer-events-none" />
    </div>
  );
}
