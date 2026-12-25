import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const LAUNCH_TARGET_ISO = '2027-01-01T00:00:00+05:30';
const LAUNCH_TARGET_MS = new Date(LAUNCH_TARGET_ISO).getTime();

function computeRemaining() {
  const diffMs = Math.max(0, LAUNCH_TARGET_MS - Date.now());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalSeconds,
    isLive: diffMs <= 0,
    days,
    hours,
    minutes,
    seconds,
  };
}

function padTwo(val) {
  return String(val).padStart(2, '0');
}

const WATER_GLASS_THEMES = {
  light: {
    surface:
      'radial-gradient(120% 85% at 50% 100%, rgba(255, 255, 255, 0.50) 0%, transparent 65%), linear-gradient(180deg, rgba(226, 232, 240, 0.46) 0%, rgba(241, 245, 249, 0.60) 56%, rgba(255, 255, 255, 0.72) 100%)',
    border: 'rgba(15, 23, 42, 0.09)',
    outerRing: 'transparent',
    shadow:
      'inset 0 2px 7px rgba(15, 23, 42, 0.085), inset 0 1px 2px rgba(15, 23, 42, 0.055), inset 0 -1px 0 rgba(255, 255, 255, 0.74), 0 1px 0 rgba(255, 255, 255, 0.42)',
    heading: '#0F172A',
    meta: '#475569',
    digit: '#0F172A',
    unit: '#64748B',
    accentDot: '#0F766E',
    divider: 'rgba(15, 23, 42, 0.09)',
    refract: 'rgba(255, 255, 255, 0.75)',
  },
  hunter: {
    surface:
      'radial-gradient(120% 90% at 12% 0%, rgba(255, 240, 220, 0.14) 0%, rgba(0, 140, 134, 0.10) 42%, rgba(16, 27, 53, 0.62) 100%)',
    border: 'rgba(255, 240, 220, 0.22)',
    outerRing: 'rgba(0, 140, 134, 0.25)',
    shadow:
      'inset 0 1px 0 rgba(255, 240, 220, 0.28), inset 0 -1px 0 rgba(0, 0, 0, 0.35), 0 20px 44px -18px rgba(4, 10, 24, 0.68)',
    heading: '#FFF0DC',
    meta: 'rgba(255, 240, 220, 0.68)',
    digit: '#FFF0DC',
    unit: 'rgba(255, 240, 220, 0.62)',
    accentDot: '#2DD4BF',
    divider: 'rgba(255, 240, 220, 0.14)',
    refract: 'rgba(255, 240, 220, 0.45)',
  },
  firmament: {
    surface:
      'radial-gradient(120% 90% at 12% 0%, rgba(255, 240, 220, 0.12) 0%, rgba(147, 197, 253, 0.10) 44%, rgba(10, 15, 35, 0.66) 100%)',
    border: 'rgba(255, 240, 220, 0.22)',
    outerRing: 'rgba(147, 197, 253, 0.24)',
    shadow:
      'inset 0 1px 0 rgba(255, 240, 220, 0.28), inset 0 -1px 0 rgba(0, 0, 0, 0.38), 0 20px 44px -18px rgba(2, 4, 12, 0.72)',
    heading: '#FFF0DC',
    meta: 'rgba(255, 240, 220, 0.68)',
    digit: '#FFF0DC',
    unit: 'rgba(255, 240, 220, 0.62)',
    accentDot: '#93C5FD',
    divider: 'rgba(255, 240, 220, 0.14)',
    refract: 'rgba(147, 197, 253, 0.5)',
  },
  dark: {
    surface:
      'radial-gradient(120% 90% at 12% 0%, rgba(255, 240, 220, 0.11) 0%, rgba(75, 51, 67, 0.42) 48%, rgba(24, 9, 13, 0.68) 100%)',
    border: 'rgba(255, 240, 220, 0.20)',
    outerRing: 'rgba(0, 140, 134, 0.20)',
    shadow:
      'inset 0 1px 0 rgba(255, 240, 220, 0.26), inset 0 -1px 0 rgba(0, 0, 0, 0.40), 0 20px 44px -18px rgba(10, 2, 5, 0.72)',
    heading: '#FFF0DC',
    meta: 'rgba(255, 240, 220, 0.68)',
    digit: '#FFF0DC',
    unit: 'rgba(255, 240, 220, 0.62)',
    accentDot: '#2DD4BF',
    divider: 'rgba(255, 240, 220, 0.14)',
    refract: 'rgba(255, 240, 220, 0.42)',
  },
};

export default function LaunchCountdown() {
  const { theme } = useTheme();
  const [timeState, setTimeState] = useState(() => computeRemaining());

  useEffect(() => {
    const tick = () => {
      const next = computeRemaining();
      setTimeState((prev) =>
        prev.totalSeconds === next.totalSeconds && prev.isLive === next.isLive ? prev : next
      );
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, []);

  const g = WATER_GLASS_THEMES[theme] || WATER_GLASS_THEMES.dark;

  const units = [
    { key: 'days', label: 'DAYS', value: padTwo(timeState.days) },
    { key: 'hours', label: 'HOURS', value: padTwo(timeState.hours) },
    { key: 'minutes', label: 'MINUTES', value: padTwo(timeState.minutes) },
    { key: 'seconds', label: 'SECONDS', value: padTwo(timeState.seconds) },
  ];

  return (
    <div
      className="pointer-events-auto select-text animate-hero-enter relative overflow-hidden rounded-[1.5rem] px-6 py-4 sm:px-7 sm:py-5 w-full lg:w-[560px] xl:w-[660px] transition-all duration-300"
      style={{
        animationDelay: '140ms',
        background: g.surface,
        backdropFilter: 'blur(22px) saturate(165%)',
        WebkitBackdropFilter: 'blur(22px) saturate(165%)',
        border: `1px solid ${g.border}`,
        outline: `1px solid ${g.outerRing}`,
        boxShadow: g.shadow,
      }}
      aria-live="polite"
    >
      {/* Curved Inward Bottom Water-Morph Reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-6 w-72 h-24 rounded-full opacity-25 blur-xl"
        style={{
          background: `radial-gradient(closest-side, ${g.refract}, transparent)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 bottom-0 h-px opacity-75"
        style={{
          background: `linear-gradient(90deg, transparent, ${g.refract}, transparent)`,
        }}
      />

      {/* Header Line */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: g.accentDot }}
          />
          <span
            className="font-heading text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase"
            style={{ color: g.heading }}
          >
            QYPULSE — LAUNCHING SOON
          </span>
        </div>

        <span
          className="text-[10px] sm:text-[11px] font-mono tracking-[0.12em] uppercase"
          style={{ color: g.meta }}
        >
          {timeState.isLive ? 'SYSTEM ACTIVE' : 'JAN 1, 2027 • 00:00 IST'}
        </span>
      </div>

      {/* Hairline Glass Divider */}
      <div
        aria-hidden="true"
        className="h-px w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${g.divider} 15%, ${g.divider} 85%, transparent)`,
        }}
      />

      {/* Countdown Digits or Live State */}
      {timeState.isLive ? (
        <div className="animate-launch-live pt-4 pb-1 flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ backgroundColor: g.accentDot }}
              />
              <span
                className="relative inline-flex rounded-full h-2.5 w-2.5"
                style={{ backgroundColor: g.accentDot }}
              />
            </span>
            <span
              className="font-heading text-2xl sm:text-3xl font-semibold tracking-[0.14em] uppercase"
              style={{ color: g.heading }}
            >
              WE ARE LIVE
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-4 items-center pt-3.5 pb-0.5">
          {units.map((unit, idx) => (
            <div key={unit.key} className="relative flex flex-col items-center justify-center px-2">
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-9 w-px"
                  style={{ backgroundColor: g.divider }}
                />
              )}
              <div
                key={`${unit.key}-${unit.value}`}
                className="font-mono text-3xl sm:text-[2.35rem] xl:text-[2.6rem] font-semibold leading-none tabular-nums tracking-tight animate-digit-tick"
                style={{ color: g.digit }}
              >
                {unit.value}
              </div>
              <div
                className="mt-2 text-[9px] sm:text-[10px] font-mono font-medium uppercase tracking-[0.18em]"
                style={{ color: g.unit }}
              >
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
