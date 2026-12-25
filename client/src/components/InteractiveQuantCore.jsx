import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

const LIQUIDITY_POOL_DEFS = [
  {
    id: 'pool-bid',
    system: 'Liquidity Depth',
    code: 'POOL-BID',
    title: 'Bid Liquidity Reservoir',
    side: 'bid',
    pos: [-0.8, -1.4, -1.4],
    metric: 'Layered Bid Depth • Tight Cushion',
    detail: 'Deep resting buy-side limit pools absorbing downward liquidity sweeps.',
  },
  {
    id: 'pool-ask',
    system: 'Liquidity Depth',
    code: 'POOL-ASK',
    title: 'Ask Supply Reservoir',
    side: 'ask',
    pos: [5.4, -1.4, -2.8],
    metric: 'Overhead Supply Wall • Layered Offers',
    detail: 'Concentrated ask-side depth tranches capping impulsive vertical breakouts.',
  },
];

const ORDER_FLOW_DEFS = [
  {
    id: 'flow-buy',
    system: 'Order Flow',
    code: 'FLOW-BUY',
    title: 'Buy-Side Flow Injector',
    bias: 'buy',
    pos: [1.6, 0.15, -0.4],
    metric: 'Buy Pressure • Net Bid Accumulation',
    detail: 'Aggressive lifting along the bid-ask spread feeding upward trend initiation.',
  },
  {
    id: 'flow-sell',
    system: 'Order Flow',
    code: 'FLOW-SELL',
    title: 'Sell-Side Pressure Hub',
    bias: 'sell',
    pos: [3.3, 0.45, -1.8],
    metric: 'Sell Pressure • Supply Absorption',
    detail: 'Programmatic distribution streams rebalancing exposure into overhead liquidity.',
  },
  {
    id: 'flow-eq',
    system: 'Order Flow',
    code: 'FLOW-EQ',
    title: 'Spread Equilibrium Nexus',
    bias: 'eq',
    pos: [2.4, 0.2, -1.2],
    metric: 'Balanced Flow • Spread Compression',
    detail: 'Central bid/ask convergence point regulating passive vs. aggressive routing.',
  },
];

const GATEWAY_DEFS = [
  {
    id: 'gw-vol',
    system: 'Execution Network',
    code: 'GW-01',
    title: 'Volatility Filter Gateway',
    pos: [0.4, 0.5, -3.6],
    metric: 'Latency Route • Risk-Gated Dispatch',
    detail: 'Regulates order throttle rates dynamically across shifting intraday variance.',
  },
  {
    id: 'gw-sor',
    system: 'Execution Network',
    code: 'GW-02',
    title: 'Smart Order Router',
    pos: [4.4, 1.35, -0.9],
    metric: 'Multi-Venue Dispatch • Slippage Shield',
    detail: 'Splits parent institutional orders seamlessly across non-correlated liquidity venues.',
  },
  {
    id: 'gw-clr',
    system: 'Execution Network',
    code: 'GW-03',
    title: 'Clearing Latency Bridge',
    pos: [1.1, 1.25, -2.5],
    metric: 'Atomic Settlement • Direct Custody',
    detail: 'Synchronizes fill confirmations back into risk models without custodial handover.',
  },
];

const TRAJECTORY_POINTS = [
  { id: 'traj-0', candleIdx: 6, code: 'TRJ-01', title: 'Support Base Test', metric: 'Absorption Phase', detail: 'Price trajectory stabilizes above bid reservoir contours.' },
  { id: 'traj-1', candleIdx: 15, code: 'TRJ-02', title: 'Liquidity Compression', metric: 'Tight Range Coil', detail: 'Volatility contracts prior to directional order-flow expansion.' },
  { id: 'traj-2', candleIdx: 24, code: 'TRJ-03', title: 'Breakout Inflection', metric: 'Momentum Surge', detail: 'Bullish imbalance pierces resting overhead resistance liquidity.' },
  { id: 'traj-3', candleIdx: 33, code: 'TRJ-04', title: 'Trend Continuation', metric: 'Execution Alignment', detail: 'Follow-through volume confirms institutional sponsorship.' },
  { id: 'traj-4', candleIdx: 42, code: 'TRJ-05', title: 'Supply Equilibrium', metric: 'Mean Reversion Zone', detail: 'Trajectory approaches overhead ask wall for balanced rebalancing.' },
];

const DEFAULT_CAMERA = {
  camPos: [2.4, 2.95, 11.4],
  lookAt: [2.0, 0.05, -1.8],
};

const THEME_PALETTES = {
  dark: {
    bgFog: 0x290b10,
    floorCss: '#24090e',
    floorGridCss: 'rgba(255, 240, 220, 0.045)',
    floorAccentCss: 'rgba(0, 140, 134, 0.12)',
    burgundyDeep: 0x5c1118,
    burgundyRich: 0x790b13,
    navyDark: 0x101b35,
    ivoryWarm: 0xfff0dc,
    ivory: 0xfff0dc,
    champagne: 0xe4d1ba,
    teal: 0x008c86,
    tealBright: 0x2dd4bf,
    glassTint: 0x3b161c,
    bullColor: 0x1a8563,
    bullEdge: 0x0f4d39,
    bearColor: 0xb0353e,
    bearEdge: 0x54171d,
  },
  light: {
    bgFog: 0xeef2f6,
    floorCss: '#e5ebf2',
    floorGridCss: 'rgba(30, 41, 59, 0.055)',
    floorAccentCss: 'rgba(0, 140, 134, 0.11)',
    burgundyDeep: 0x790b13,
    burgundyRich: 0x790b13,
    navyDark: 0x101b35,
    ivoryWarm: 0xfff0dc,
    ivory: 0x1e293b,
    champagne: 0x475569,
    teal: 0x008c86,
    tealBright: 0x0f766e,
    glassTint: 0xcbd5e1,
    bullColor: 0x15805d,
    bullEdge: 0x0f513b,
    bearColor: 0xb4323b,
    bearEdge: 0x6e1a21,
  },
  hunter: {
    bgFog: 0x1e3823,
    floorCss: '#1a321f',
    floorGridCss: 'rgba(255, 240, 220, 0.045)',
    floorAccentCss: 'rgba(0, 140, 134, 0.12)',
    burgundyDeep: 0x1b3620,
    burgundyRich: 0x790b13,
    navyDark: 0x101b35,
    ivoryWarm: 0xfff0dc,
    ivory: 0xfff0dc,
    champagne: 0xd9cbb8,
    teal: 0x008c86,
    tealBright: 0x2dd4bf,
    glassTint: 0x101b35,
    bullColor: 0x1c8a64,
    bullEdge: 0x11523c,
    bearColor: 0xa8363e,
    bearEdge: 0x59191f,
  },
  firmament: {
    bgFog: 0x080d1e,
    floorCss: '#070b1a',
    floorGridCss: 'rgba(255, 240, 220, 0.04)',
    floorAccentCss: 'rgba(0, 140, 134, 0.12)',
    burgundyDeep: 0x162044,
    burgundyRich: 0x790b13,
    navyDark: 0x101b35,
    ivoryWarm: 0xfff0dc,
    ivory: 0xfff0dc,
    champagne: 0xcbd5e1,
    teal: 0x008c86,
    tealBright: 0x2dd4bf,
    glassTint: 0x1e293b,
    bullColor: 0x188560,
    bullEdge: 0x0e4d38,
    bearColor: 0xab3640,
    bearEdge: 0x5c1a21,
  },
};

const TRAIL_LEN = 12;
const RIPPLE_LEN = 4;

// -----------------------------------------------------------------------------
// GLSL SHADER 1: Interactive Fluid Liquidity Simulation Surface
// -----------------------------------------------------------------------------
const LIQUID_SIM_VERT = `
  uniform float uTime;
  uniform vec2 uOffset;
  uniform vec3 uTrail[${TRAIL_LEN}];
  uniform vec2 uTrailVel[${TRAIL_LEN}];
  uniform vec4 uRipples[${RIPPLE_LEN}];

  varying float vHeight;
  varying float vWake;
  varying float vPressure;
  varying vec2 vWorldXZ;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

  float evalField(vec2 wxz, out float wakeOut, out float pressOut) {
    float swell1 = sin(wxz.x * 0.34 + uTime * 0.52) * cos(wxz.y * 0.38 - uTime * 0.44) * 0.24;
    float swell2 = sin((wxz.x * 0.62 - wxz.y * 0.54) + uTime * 0.88) * 0.14;
    float swell3 = cos(wxz.x * 0.18 + wxz.y * 0.25 - uTime * 0.35) * 0.16;
    float h = swell1 + swell2 + swell3;

    float wake = 0.0;
    float wakeHeight = 0.0;
    for (int i = 0; i < ${TRAIL_LEN}; i++) {
      float s = uTrail[i].z;
      if (s > 0.005) {
        vec2 diff = wxz - uTrail[i].xy;
        float d2 = dot(diff, diff);
        vec2 vel = uTrailVel[i];
        float speed = min(6.5, length(vel));
        vec2 dir = speed > 0.01 ? vel / speed : vec2(1.0, 0.0);

        float along = dot(diff, dir);
        float perp = dot(diff, vec2(-dir.y, dir.x));
        float shapedDist = sqrt(along * along * 0.5 + perp * perp * 1.1 + 0.04);

        float env = exp(-d2 * 0.18) * s;
        float ripple = sin(shapedDist * 2.6 - uTime * 3.8) * 0.18 + 0.45;
        wakeHeight += env * ripple * (0.28 + min(0.35, speed * 0.055));
        wake += env * (0.25 + min(0.35, speed * 0.05));
      }
    }
    h += 0.52 * tanh(wakeHeight);

    float press = 0.0;
    float pressHeight = 0.0;
    for (int j = 0; j < ${RIPPLE_LEN}; j++) {
      float st = uRipples[j].w;
      if (st > 0.005) {
        float dist = length(wxz - uRipples[j].xy);
        float rad = uRipples[j].z;
        float delta = dist - rad;
        float ringEnv = exp(-delta * delta * 0.58) * st;
        float ringWave = cos(delta * 3.1);
        pressHeight += ringEnv * ringWave * 0.34;
        press += ringEnv;
      }
    }
    h += clamp(pressHeight, -0.45, 0.45);

    wakeOut = min(1.0, wake);
    pressOut = min(1.0, press);
    return h;
  }

  void main() {
    vec3 pos = position;
    vec2 wxz = vec2(pos.x + uOffset.x, -pos.y + uOffset.y);

    float w0, p0;
    float h0 = evalField(wxz, w0, p0);

    float eps = 0.22;
    float wd, pd;
    float hx = evalField(wxz + vec2(eps, 0.0), wd, pd);
    float hz = evalField(wxz + vec2(0.0, eps), wd, pd);

    pos.z += h0;

    vec3 nLocal = normalize(vec3(-(hx - h0) / eps, (hz - h0) / eps, 1.0));
    vViewNormal = normalize(normalMatrix * nLocal);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vHeight = h0;
    vWake = min(1.0, w0);
    vPressure = min(1.0, p0);
    vWorldXZ = wxz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIQUID_SIM_FRAG = `
  uniform vec3 uBaseColor;
  uniform vec3 uTealColor;
  uniform vec3 uTealBright;
  uniform vec3 uIvoryColor;
  uniform vec3 uKeyDir;
  uniform float uThemeLight;

  varying float vHeight;
  varying float vWake;
  varying float vPressure;
  varying vec2 vWorldXZ;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 n = normalize(vViewNormal);
    vec3 v = normalize(vViewPos);
    vec3 l = normalize(uKeyDir);
    vec3 h = normalize(l + v);

    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.35);
    float spec = pow(max(dot(n, h), 0.0), 42.0);
    float diffuse = max(dot(n, l), 0.0);

    float iso = 1.0 - abs(fract(vHeight * 2.1) - 0.5) * 2.0;
    float contour = smoothstep(0.84, 0.99, iso);

    vec2 g = abs(fract(vWorldXZ * 0.58 - 0.5) - 0.5) / max(fwidth(vWorldXZ * 0.58), vec2(0.001));
    float grid = 1.0 - min(min(g.x, g.y), 1.0);

    vec3 col = mix(uBaseColor, uTealColor, 0.22 + fresnel * 0.42 + clamp(vHeight * 0.38, 0.0, 0.35));
    col = mix(col, uTealBright, clamp(contour * 0.38 + vWake * 0.26 + vPressure * 0.36, 0.0, 0.75));
    col += uIvoryColor * (spec * 0.52 + vPressure * 0.18 + diffuse * 0.05);

    float viewDist = length(vViewPos);
    float distFade = exp(-viewDist * 0.044);

    float baseAlpha = uThemeLight > 0.5 ? 0.34 : 0.44;
    float alpha = (baseAlpha + fresnel * 0.24 + contour * 0.16 + grid * 0.12 + vWake * 0.16 + vPressure * 0.22) * distFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.04, 0.76));
  }
`;

// -----------------------------------------------------------------------------
// GLSL SHADER 2: Flowing Liquidity Stream Ribbons & Momentum Waves
// -----------------------------------------------------------------------------
const RIBBON_FLUID_VERT = `
  uniform float uTime;
  uniform float uLaneZ;
  uniform float uSpeed;
  uniform float uAmpBoost;
  uniform vec3 uTrail[${TRAIL_LEN}];
  uniform vec4 uRipples[${RIPPLE_LEN}];
  varying vec2 vUv;
  varying float vExcite;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wx = pos.x + 1.5;
    float wz = uLaneZ;

    float wave = sin(wx * 0.45 - uTime * uSpeed + uLaneZ) * (0.14 * uAmpBoost);
    float excite = 0.0;

    float wakeH = 0.0;
    for (int i = 0; i < ${TRAIL_LEN}; i++) {
      float s = uTrail[i].z;
      if (s > 0.01) {
        float d2 = dot(vec2(wx, wz) - uTrail[i].xy, vec2(wx, wz) - uTrail[i].xy);
        float w = exp(-d2 * 0.2) * s;
        wakeH += w * 0.22;
        excite += w * 0.35;
      }
    }
    wave += 0.38 * tanh(wakeH);
    for (int j = 0; j < ${RIPPLE_LEN}; j++) {
      float st = uRipples[j].w;
      if (st > 0.01) {
        float dist = length(vec2(wx, wz) - uRipples[j].xy);
        float d = dist - uRipples[j].z;
        float r = exp(-d * d * 0.62) * st;
        wave += r * cos(d * 3.1) * 0.26;
        excite += r * 0.45;
      }
    }

    pos.y += clamp(wave, -0.42, 0.55);
    vExcite = min(0.95, excite);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RIBBON_FLUID_FRAG = `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uAmpBoost;
  uniform vec3 uTealColor;
  uniform vec3 uIvoryColor;
  varying vec2 vUv;
  varying float vExcite;

  void main() {
    float edgeSoft = sin(vUv.y * 3.14159265);
    float endSoft = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
    float stream = smoothstep(0.45, 0.98, sin(vUv.x * 26.0 - uTime * (uSpeed * 2.4)));
    vec3 col = mix(uTealColor, uIvoryColor, stream * 0.45 + vExcite * 0.55);
    float alpha = edgeSoft * endSoft * (0.14 + stream * 0.22 + vExcite * 0.34) * min(1.5, uAmpBoost);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
  }
`;

function createStudioEnvironment(renderer, palette) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(palette.bgFog);

  const softBoxGeo = new THREE.PlaneGeometry(24, 6);
  const topLightMat = new THREE.MeshBasicMaterial({ color: palette.ivoryWarm, side: THREE.DoubleSide });
  const sideTealMat = new THREE.MeshBasicMaterial({ color: palette.tealBright, side: THREE.DoubleSide });
  const warmSideMat = new THREE.MeshBasicMaterial({ color: palette.champagne, side: THREE.DoubleSide });
  const burgundyBounceMat = new THREE.MeshBasicMaterial({ color: palette.burgundyRich, side: THREE.DoubleSide });
  const navyHorizonMat = new THREE.MeshBasicMaterial({ color: palette.navyDark, side: THREE.DoubleSide });

  [
    { pos: [0, 12, 4], rot: [Math.PI / 2.6, 0, 0], mat: topLightMat },
    { pos: [-12, 4, 2], rot: [0, Math.PI / 2.2, 0], mat: sideTealMat },
    { pos: [12, 5, -4], rot: [0, -Math.PI / 2.2, 0], mat: warmSideMat },
    { pos: [0, -7, -6], rot: [-Math.PI / 2.4, 0, 0], mat: burgundyBounceMat },
    { pos: [0, 3, -13], rot: [0, 0, 0], mat: navyHorizonMat },
  ].forEach((p) => {
    const m = new THREE.Mesh(softBoxGeo, p.mat);
    m.position.set(...p.pos);
    m.rotation.set(...p.rot);
    envScene.add(m);
  });

  const rt = pmrem.fromScene(envScene, 0.065);
  softBoxGeo.dispose();
  topLightMat.dispose();
  sideTealMat.dispose();
  warmSideMat.dispose();
  burgundyBounceMat.dispose();
  navyHorizonMat.dispose();
  pmrem.dispose();
  return rt;
}

function createTranslucentRibbonGeo(curve, width = 0.24, segments = 64) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const halfW = width * 0.5;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const binormal = frames.binormals[i];
    const normal = frames.normals[i];
    const twist = Math.sin(t * Math.PI) * 0.35;
    const axis = binormal.clone().multiplyScalar(Math.cos(twist)).add(normal.clone().multiplyScalar(Math.sin(twist))).normalize();
    const surfN = normal.clone().multiplyScalar(Math.cos(twist)).sub(binormal.clone().multiplyScalar(Math.sin(twist))).normalize();

    const left = pt.clone().addScaledVector(axis, -halfW);
    const right = pt.clone().addScaledVector(axis, halfW);
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    normals.push(surfN.x, surfN.y, surfN.z, surfN.x, surfN.y, surfN.z);
    uvs.push(t, 0, t, 1);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createFloorGridTexture(palette) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = palette.floorCss;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = palette.floorGridCss;
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i + 0.5, 0);
    ctx.lineTo(i + 0.5, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i + 0.5);
    ctx.lineTo(size, i + 0.5);
    ctx.stroke();
  }

  ctx.strokeStyle = palette.floorAccentCss;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0.75, 0.75, size - 1.5, size - 1.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  tex.anisotropy = 4;
  return tex;
}

function createBeveledCandleGeo(width = 0.145, depth = 0.145) {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const bevel = 0.014;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + bevel, -hd);
  shape.lineTo(hw - bevel, -hd);
  shape.lineTo(hw, -hd + bevel);
  shape.lineTo(hw, hd - bevel);
  shape.lineTo(hw - bevel, hd);
  shape.lineTo(-hw + bevel, hd);
  shape.lineTo(-hw, hd - bevel);
  shape.lineTo(-hw, -hd + bevel);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.012,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function evaluateFluidHeightCPU(wx, wz, elapsed, trails, ripples) {
  const swell1 = Math.sin(wx * 0.34 + elapsed * 0.52) * Math.cos(wz * 0.38 - elapsed * 0.44) * 0.24;
  const swell2 = Math.sin(wx * 0.62 - wz * 0.54 + elapsed * 0.88) * 0.14;
  const swell3 = Math.cos(wx * 0.18 + wz * 0.25 - elapsed * 0.35) * 0.16;
  let h = swell1 + swell2 + swell3;
  let shearX = 0;
  let shearZ = 0;
  let energy = 0;

  let wakeH = 0;
  let pressH = 0;
  for (let i = 0; i < trails.length; i++) {
    const tr = trails[i];
    if (tr.s > 0.005) {
      const dx = wx - tr.x;
      const dz = wz - tr.z;
      const d2 = dx * dx + dz * dz;
      const speed = Math.min(6.5, Math.hypot(tr.vx, tr.vz));
      const env = Math.exp(-d2 * 0.18) * tr.s;
      const mult = 0.28 + Math.min(0.35, speed * 0.055);
      wakeH += env * 0.45 * mult;
      energy += env * 0.35;
      if (speed > 0.01) {
        shearX += (tr.vx / speed) * env * Math.min(0.14, speed * 0.015);
        shearZ += (tr.vz / speed) * env * Math.min(0.14, speed * 0.015);
      }
    }
  }
  h += 0.52 * Math.tanh(wakeH);

  for (let j = 0; j < ripples.length; j++) {
    const rp = ripples[j];
    if (rp.st > 0.005) {
      const dist = Math.hypot(wx - rp.x, wz - rp.z);
      const delta = dist - rp.r;
      const env = Math.exp(-delta * delta * 0.58) * rp.st;
      pressH += env * Math.cos(delta * 3.1) * 0.34;
      energy += env * 0.55;
    }
  }
  h += Math.max(-0.45, Math.min(0.45, pressH));

  return {
    h,
    shearX: Math.max(-0.22, Math.min(0.22, shearX)),
    shearZ: Math.max(-0.22, Math.min(0.22, shearZ)),
    energy: Math.min(1.0, energy),
  };
}

/**
 * InteractiveQuantCore — Unified 3D Institutional Financial Infrastructure
 * Combines fluid-coupled 3D OHLC candlesticks with 6 distinct interactive 3D
 * trading objects: Liquidity Depth Pools, Order Flow Signal Nodes & Streams,
 * Vertical Volume Profile Ladder, Price Trajectory Waypoints, Execution Gateways,
 * and Market Momentum Wave Structures.
 */
export default function InteractiveQuantCore() {
  const containerRef = useRef(null);
  const burstEnergyRef = useRef(0);

  const { theme } = useTheme();
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    const palette = THEME_PALETTES[theme] || THEME_PALETTES.dark;
    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(palette.bgFog, 0.036);

    const envRT = createStudioEnvironment(renderer, palette);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 160);
    camera.position.set(...DEFAULT_CAMERA.camPos);

    scene.add(
      new THREE.HemisphereLight(
        palette.ivory,
        palette.burgundyDeep,
        theme === 'light' ? 0.9 : 0.58
      )
    );

    const keyLight = new THREE.DirectionalLight(palette.ivory, 2.3);
    keyLight.position.set(9, 14, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillTealLight = new THREE.DirectionalLight(palette.tealBright, 1.05);
    fillTealLight.position.set(-10, 5, -6);
    scene.add(fillTealLight);

    const marketRoot = new THREE.Group();
    const bgDepthGroup = new THREE.Group();
    const midDepthGroup = new THREE.Group();
    const fgDepthGroup = new THREE.Group();
    marketRoot.add(bgDepthGroup, midDepthGroup, fgDepthGroup);
    scene.add(marketRoot);

    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };
    const interactiveMeshes = [];

    // -------------------------------------------------------------------------
    // 1. ARCHITECTURAL BASE + FLUID LIQUIDITY SIMULATION OCEAN
    // -------------------------------------------------------------------------
    const floorTex = track(createFloorGridTexture(palette));
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        metalness: 0.25,
        roughness: 0.72,
        envMapIntensity: 0.55,
      })
    );
    const floorPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(54, 36)), floorMat);
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.set(2.0, -1.68, -2.5);
    floorPlane.receiveShadow = true;
    marketRoot.add(floorPlane);

    const trailState = Array.from({ length: TRAIL_LEN }, () => ({ x: 99, z: 99, s: 0, vx: 0, vz: 0 }));
    const rippleState = Array.from({ length: RIPPLE_LEN }, () => ({ x: 99, z: 99, r: 0, st: 0 }));
    let trailHead = 0;
    let rippleHead = 0;

    const uTrailArr = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector3(99, 99, 0));
    const uTrailVelArr = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector2(0, 0));
    const uRipplesArr = Array.from({ length: RIPPLE_LEN }, () => new THREE.Vector4(99, 99, 0, 0));

    const liquidUniforms = {
      uTime: { value: 0 },
      uOffset: { value: new THREE.Vector2(1.5, -2.0) },
      uTrail: { value: uTrailArr },
      uTrailVel: { value: uTrailVelArr },
      uRipples: { value: uRipplesArr },
      uBaseColor: { value: new THREE.Color(palette.glassTint) },
      uTealColor: { value: new THREE.Color(palette.teal) },
      uTealBright: { value: new THREE.Color(palette.tealBright) },
      uIvoryColor: { value: new THREE.Color(palette.ivory) },
      uKeyDir: { value: new THREE.Vector3(0.55, 0.78, 0.48) },
      uThemeLight: { value: theme === 'light' ? 1.0 : 0.0 },
    };

    const liquidSurface = new THREE.Mesh(
      track(new THREE.PlaneGeometry(40, 22, isMobile ? 54 : 96, isMobile ? 32 : 56)),
      track(
        new THREE.ShaderMaterial({
          uniforms: liquidUniforms,
          vertexShader: LIQUID_SIM_VERT,
          fragmentShader: LIQUID_SIM_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    liquidSurface.rotation.x = -Math.PI / 2;
    liquidSurface.position.set(1.5, -1.36, -2.0);
    midDepthGroup.add(liquidSurface);

    // -------------------------------------------------------------------------
    // SYSTEM A: LIQUIDITY DEPTH — Decapped 3D QFP Microprocessor Chips (Theme-Matched)
    // -------------------------------------------------------------------------
    const liquidityPools = [];
    const makeChamferedShape = (h, c) => {
      const s = new THREE.Shape();
      s.moveTo(-h + c, -h);
      s.lineTo(h - c, -h);
      s.lineTo(h, -h + c);
      s.lineTo(h, h - c);
      s.lineTo(h - c, h);
      s.lineTo(-h + c, h);
      s.lineTo(-h, h - c);
      s.lineTo(-h, -h + c);
      s.closePath();
      return s;
    };

    const makeChamferedHolePath = (h, c) => {
      const p = new THREE.Path();
      p.moveTo(-h + c, -h);
      p.lineTo(-h, -h + c);
      p.lineTo(-h, h - c);
      p.lineTo(-h + c, h);
      p.lineTo(h - c, h);
      p.lineTo(h, h - c);
      p.lineTo(h, -h + c);
      p.lineTo(h - c, -h);
      p.closePath();
      return p;
    };

    const qfpFrameShape = makeChamferedShape(1.04, 0.14);
    qfpFrameShape.holes.push(makeChamferedHolePath(0.88, 0.08));

    const chipFrameGeo = track(
      new THREE.ExtrudeGeometry(qfpFrameShape, {
        depth: 0.075,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      })
    );
    chipFrameGeo.rotateX(-Math.PI / 2);

    const chipCavityGeo = track(
      new THREE.ExtrudeGeometry(makeChamferedShape(0.94, 0.1), {
        depth: 0.044,
        bevelEnabled: false,
      })
    );
    chipCavityGeo.rotateX(-Math.PI / 2);

    const chipCavityTopGeo = track(new THREE.PlaneGeometry(1.78, 1.78));
    chipCavityTopGeo.rotateX(-Math.PI / 2);

    const chipCenterDieGeo = track(
      new THREE.ExtrudeGeometry(makeChamferedShape(0.39, 0.018), {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    chipCenterDieGeo.rotateX(-Math.PI / 2);

    // Gull-wing QFP lead leg side profile (extends outward from 0 -> 0.22 along +X then steps down)
    const leadProfile = new THREE.Shape();
    leadProfile.moveTo(0, 0.014);
    leadProfile.lineTo(0.085, 0.014);
    leadProfile.lineTo(0.13, -0.024);
    leadProfile.lineTo(0.21, -0.024);
    leadProfile.lineTo(0.21, -0.044);
    leadProfile.lineTo(0.115, -0.044);
    leadProfile.lineTo(0.07, -0.006);
    leadProfile.lineTo(0, -0.006);
    leadProfile.closePath();

    const qfpLeadGeo = track(
      new THREE.ExtrudeGeometry(leadProfile, {
        depth: 0.028,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.003,
        bevelSegments: 1,
      })
    );
    qfpLeadGeo.translate(0, 0, -0.014);
    qfpLeadGeo.rotateY(-Math.PI / 2);

    const createQfpCircuitTextures = (baseCss, traceCss, brightCss) => {
      const S = 512;
      const colorCanvas = document.createElement('canvas');
      colorCanvas.width = S;
      colorCanvas.height = S;
      const cCtx = colorCanvas.getContext('2d');

      const bumpCanvas = document.createElement('canvas');
      bumpCanvas.width = S;
      bumpCanvas.height = S;
      const bCtx = bumpCanvas.getContext('2d');

      cCtx.fillStyle = baseCss;
      cCtx.fillRect(0, 0, S, S);
      bCtx.fillStyle = '#181818';
      bCtx.fillRect(0, 0, S, S);

      const cx = S / 2;
      const cy = S / 2;
      const dieHalf = 112;
      const edgeHalf = 236;
      const leadsPerSide = 20;

      cCtx.lineWidth = 2.0;
      bCtx.lineWidth = 2.4;

      for (let side = 0; side < 4; side++) {
        cCtx.save();
        bCtx.save();
        cCtx.translate(cx, cy);
        bCtx.translate(cx, cy);
        cCtx.rotate((side * Math.PI) / 2);
        bCtx.rotate((side * Math.PI) / 2);

        for (let i = 0; i < leadsPerSide; i++) {
          const u = (i / (leadsPerSide - 1)) * 2 - 1;
          const dieX = u * (dieHalf - 10);
          const outerX = u * 196;
          const elbow1Y = dieHalf + 24 + Math.abs(u) * 26;
          const elbow2Y = edgeHalf - 28;

          const isHighlight = i % 4 === 0;
          cCtx.strokeStyle = isHighlight ? brightCss : traceCss;
          cCtx.globalAlpha = isHighlight ? 0.85 : 0.48;
          bCtx.strokeStyle = isHighlight ? '#ededed' : '#9c9c9c';

          [cCtx, bCtx].forEach((ctx) => {
            ctx.beginPath();
            ctx.moveTo(dieX, dieHalf);
            ctx.lineTo(dieX, elbow1Y);
            ctx.lineTo(outerX, elbow2Y);
            ctx.lineTo(outerX, edgeHalf);
            ctx.stroke();
          });

          cCtx.fillStyle = brightCss;
          cCtx.globalAlpha = 0.72;
          cCtx.fillRect(dieX - 2, dieHalf - 10, 4, 10);
          bCtx.fillStyle = '#ffffff';
          bCtx.fillRect(dieX - 2, dieHalf - 10, 4, 10);
        }

        cCtx.strokeStyle = traceCss;
        cCtx.globalAlpha = 0.35;
        bCtx.strokeStyle = '#707070';
        for (let r = 0; r < 5; r++) {
          const ry = dieHalf + 18 + r * 20;
          const rx = dieHalf + 14 + r * 16;
          cCtx.beginPath();
          cCtx.moveTo(-rx, ry);
          cCtx.lineTo(rx, ry);
          cCtx.stroke();
          bCtx.beginPath();
          bCtx.moveTo(-rx, ry);
          bCtx.lineTo(rx, ry);
          bCtx.stroke();
        }

        cCtx.fillStyle = traceCss;
        bCtx.fillStyle = '#8e8e8e';
        for (let bx = 0; bx < 4; bx++) {
          for (let by = 0; by < 3; by++) {
            const rx = dieHalf + 26 + bx * 18;
            const ry = -60 + by * 28;
            cCtx.globalAlpha = 0.28 + ((bx + by) % 2) * 0.16;
            cCtx.fillRect(rx, ry, 13, 20);
            bCtx.fillRect(rx, ry, 13, 20);
          }
        }

        cCtx.restore();
        bCtx.restore();
      }

      const mapTex = track(new THREE.CanvasTexture(colorCanvas));
      mapTex.anisotropy = 4;
      mapTex.colorSpace = THREE.SRGBColorSpace;
      const bumpTex = track(new THREE.CanvasTexture(bumpCanvas));
      bumpTex.anisotropy = 4;
      return { mapTex, bumpTex };
    };

    const poolHitGeo = track(new THREE.BoxGeometry(2.5, 0.55, 2.5));
    const invisibleHitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const leadsPerSide = 20;
    const totalLeads = leadsPerSide * 4;
    const leadDummy = new THREE.Object3D();

    LIQUIDITY_POOL_DEFS.forEach((def) => {
      const isBid = def.side === 'bid';
      const group = new THREE.Group();
      group.position.set(...def.pos);
      group.rotation.y = isBid ? 0.18 : -0.22;

      const accentColor = isBid ? palette.tealBright : palette.champagne;
      const secondaryAccent = isBid ? palette.teal : palette.ivory;
      const accentCss = `#${new THREE.Color(accentColor).getHexString()}`;
      const secondaryCss = `#${new THREE.Color(secondaryAccent).getHexString()}`;
      const baseCss = theme === 'light' ? '#1a2333' : theme === 'hunter' ? '#0f2414' : theme === 'firmament' ? '#080e24' : '#1b070b';

      const { mapTex, bumpTex } = createQfpCircuitTextures(baseCss, secondaryCss, accentCss);

      const frameMat = track(
        new THREE.MeshPhysicalMaterial({
          color: theme === 'light' ? 0x263244 : palette.glassTint,
          emissive: isBid ? palette.teal : palette.burgundyDeep,
          emissiveIntensity: 0.12,
          metalness: 0.32,
          roughness: 0.28,
          clearcoat: 0.85,
          transparent: true,
          opacity: 0.94,
        })
      );
      const cavityMat = track(
        new THREE.MeshStandardMaterial({
          map: mapTex,
          bumpMap: bumpTex,
          bumpScale: 0.032,
          emissive: accentColor,
          emissiveMap: mapTex,
          emissiveIntensity: 0.22,
          metalness: 0.65,
          roughness: 0.3,
        })
      );
      const dieMat = track(
        new THREE.MeshPhysicalMaterial({
          color: theme === 'light' ? 0x161f2e : palette.burgundyDeep,
          emissive: secondaryAccent,
          emissiveIntensity: 0.1,
          metalness: 0.38,
          roughness: 0.26,
          clearcoat: 0.88,
          clearcoatRoughness: 0.16,
        })
      );
      const leadMat = track(
        new THREE.MeshStandardMaterial({
          color: accentColor,
          emissive: secondaryAccent,
          emissiveIntensity: 0.2,
          metalness: 0.92,
          roughness: 0.16,
        })
      );

      const cavityBaseMesh = new THREE.Mesh(chipCavityGeo, frameMat);
      cavityBaseMesh.receiveShadow = true;
      cavityBaseMesh.castShadow = true;

      const frameMesh = new THREE.Mesh(chipFrameGeo, frameMat);
      frameMesh.position.y = 0.015;
      frameMesh.castShadow = true;
      frameMesh.receiveShadow = true;

      const cavityFloorMesh = new THREE.Mesh(chipCavityTopGeo, cavityMat);
      cavityFloorMesh.position.y = 0.046;
      cavityFloorMesh.receiveShadow = true;

      const dieMesh = new THREE.Mesh(chipCenterDieGeo, dieMat);
      dieMesh.position.y = 0.046;
      dieMesh.castShadow = true;

      const leadsInstanced = new THREE.InstancedMesh(qfpLeadGeo, leadMat, totalLeads);
      leadsInstanced.castShadow = true;
      let leadIdx = 0;
      for (let side = 0; side < 4; side++) {
        const yaw = (side * Math.PI) / 2;
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        for (let i = 0; i < leadsPerSide; i++) {
          const offset = -0.82 + (i / (leadsPerSide - 1)) * 1.64;
          const localZ = 1.03;
          const lx = offset * cosY + localZ * sinY;
          const lz = -offset * sinY + localZ * cosY;
          leadDummy.position.set(lx, 0.036, lz);
          leadDummy.rotation.set(0, yaw, 0);
          leadDummy.scale.setScalar(1);
          leadDummy.updateMatrix();
          leadsInstanced.setMatrixAt(leadIdx++, leadDummy.matrix);
        }
      }
      leadsInstanced.instanceMatrix.needsUpdate = true;

      // Layered 3D Bid/Ask Liquidity Depth Strata suspended cleanly above QFP chip
      const stanchionMat = track(
        new THREE.MeshStandardMaterial({
          color: palette.navyDark,
          metalness: 0.88,
          roughness: 0.22,
        })
      );
      const trimMat = track(
        new THREE.MeshStandardMaterial({
          color: palette.ivoryWarm,
          emissive: isBid ? palette.teal : palette.burgundyRich,
          emissiveIntensity: 0.28,
          metalness: 0.82,
          roughness: 0.2,
        })
      );
      const stanchionGeo = track(new THREE.BoxGeometry(0.022, 0.56, 0.022));
      [
        [-0.72, -0.72],
        [0.72, -0.72],
        [-0.72, 0.72],
        [0.72, 0.72],
      ].forEach(([sx, sz]) => {
        const post = new THREE.Mesh(stanchionGeo, stanchionMat);
        post.position.set(sx, 0.34, sz);
        group.add(post);
      });

      const depthPlates = [];
      for (let tier = 0; tier < 3; tier++) {
        const span = 1.38 - tier * 0.28;
        const baseY = 0.28 + tier * 0.14;
        const strataMat = track(
          new THREE.MeshPhysicalMaterial({
            color: isBid ? palette.teal : palette.burgundyRich,
            emissive: isBid ? palette.tealBright : palette.burgundyRich,
            emissiveIntensity: 0.16,
            metalness: 0.14,
            roughness: 0.1,
            transmission: 0.7,
            ior: 1.48,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.54 - tier * 0.08,
          })
        );
        const plateGeo = track(new THREE.BoxGeometry(span, 0.018, span));
        const plate = new THREE.Mesh(plateGeo, strataMat);
        plate.position.y = baseY;
        const edgeRim = new THREE.LineSegments(track(new THREE.EdgesGeometry(plateGeo)), track(new THREE.LineBasicMaterial({ color: isBid ? palette.tealBright : palette.ivoryWarm, transparent: true, opacity: 0.68 })));
        plate.add(edgeRim);
        const frontBar = new THREE.Mesh(track(new THREE.BoxGeometry(span * 0.55, 0.022, 0.022)), trimMat);
        frontBar.position.z = span * 0.5;
        plate.add(frontBar);
        group.add(plate);
        depthPlates.push({ mesh: plate, mat: strataMat, baseY, tier });
      }

      const hitMesh = new THREE.Mesh(poolHitGeo, invisibleHitMat);
      hitMesh.position.y = 0.32;
      hitMesh.userData.interactiveObj = {
        id: def.id,
        kind: 'pool',
        system: def.system,
        code: def.code,
        title: def.title,
        metric: def.metric,
        detail: def.detail,
        focusPos: [def.pos[0], -1.1, def.pos[2]],
      };
      interactiveMeshes.push(hitMesh);

      group.add(cavityBaseMesh, frameMesh, cavityFloorMesh, dieMesh, leadsInstanced, hitMesh);
      midDepthGroup.add(group);
      liquidityPools.push({ def, group, glassMat: dieMat, cavityMat, traceMat: leadMat, depthPlates });
    });

    // -------------------------------------------------------------------------
    // DECORATIVE ARCHITECTURAL SYSTEMS (Glass Colonnade, Curved System Ribbons & Bus Trusses)
    // -------------------------------------------------------------------------
    const archDarkNavyMat = track(
      new THREE.MeshStandardMaterial({
        color: palette.navyDark,
        metalness: 0.85,
        roughness: 0.24,
      })
    );
    const archBurgundyGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.burgundyRich,
        emissive: palette.burgundyRich,
        emissiveIntensity: 0.14,
        metalness: 0.15,
        roughness: 0.1,
        transmission: 0.72,
        ior: 1.5,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.62,
      })
    );
    const archAquaGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.teal,
        emissive: palette.tealBright,
        emissiveIntensity: 0.14,
        metalness: 0.12,
        roughness: 0.08,
        transmission: 0.74,
        ior: 1.48,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.56,
      })
    );
    const archIvoryTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: palette.ivoryWarm,
        emissive: palette.ivoryWarm,
        emissiveIntensity: 0.22,
        metalness: 0.78,
        roughness: 0.2,
      })
    );

    // 1) Floating Background Architectural Smoked-Glass Fins along Horizon
    const horizonFins = [];
    const finPositions = [-4.6, -1.8, 0.9, 3.6, 6.4, 9.2];
    const finGlassGeo = track(new THREE.BoxGeometry(0.1, 1.35, 0.72));
    const finMullionGeo = track(new THREE.BoxGeometry(0.036, 1.42, 0.036));
    const finCapGeo = track(new THREE.BoxGeometry(0.13, 0.025, 0.78));
    finPositions.forEach((fx, fIdx) => {
      const finGroup = new THREE.Group();
      const baseH = -0.88 + (fIdx % 3) * 0.16;
      finGroup.position.set(fx, baseH, -5.85 - (fIdx % 2) * 0.45);
      const isAquaFin = fIdx % 2 === 0;
      const blade = new THREE.Mesh(finGlassGeo, isAquaFin ? archAquaGlassMat : archBurgundyGlassMat);
      blade.castShadow = true;
      const mullion = new THREE.Mesh(finMullionGeo, archDarkNavyMat);
      mullion.position.z = 0.36;
      const topCap = new THREE.Mesh(finCapGeo, archIvoryTrimMat);
      topCap.position.y = 0.69;
      finGroup.add(blade, mullion, topCap);
      bgDepthGroup.add(finGroup);
      horizonFins.push({ group: finGroup, baseY: baseH, phase: fIdx * 0.85 });
    });

    // 2) Illuminated Metallic Floor Bus Conduits connecting Pools <-> Matching Engine
    [LIQUIDITY_POOL_DEFS[0].pos, LIQUIDITY_POOL_DEFS[1].pos].forEach((pPos, idx) => {
      const startV = new THREE.Vector3(pPos[0], -1.42, pPos[2]);
      const midV = new THREE.Vector3((pPos[0] + ORDER_FLOW_DEFS[2].pos[0]) * 0.5, -1.42, (pPos[2] + ORDER_FLOW_DEFS[2].pos[2]) * 0.5 + (idx === 0 ? 0.55 : -0.45));
      const endV = new THREE.Vector3(ORDER_FLOW_DEFS[2].pos[0], -1.42, ORDER_FLOW_DEFS[2].pos[2]);
      const trussCurve = new THREE.CatmullRomCurve3([startV, midV, endV]);
      midDepthGroup.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(trussCurve, 28, 0.024, 6, false)), archDarkNavyMat),
        new THREE.Mesh(track(new THREE.TubeGeometry(trussCurve, 28, 0.009, 6, false)), idx === 0 ? archAquaGlassMat : archIvoryTrimMat)
      );
    });

    // 3) Curved Translucent Architectural Ribbons connecting Systems
    const decoRibbons = [];
    const ribbonSpecs = [
      {
        pts: [
          new THREE.Vector3(-0.8, -1.15, -1.4),
          new THREE.Vector3(0.85, -0.32, -0.8),
          new THREE.Vector3(2.4, 0.12, -1.2),
          new THREE.Vector3(4.0, -0.26, -1.9),
          new THREE.Vector3(5.4, -1.15, -2.8),
        ],
        width: 0.22,
        mat: archBurgundyGlassMat,
        edgeColor: palette.ivoryWarm,
      },
      {
        pts: [
          new THREE.Vector3(1.6, 0.15, -0.4),
          new THREE.Vector3(2.55, 0.85, -0.55),
          new THREE.Vector3(3.65, 1.18, -0.78),
          new THREE.Vector3(4.4, 1.35, -0.9),
        ],
        width: 0.16,
        mat: archAquaGlassMat,
        edgeColor: palette.tealBright,
      },
      {
        pts: [
          new THREE.Vector3(0.4, 0.5, -3.6),
          new THREE.Vector3(0.75, 1.12, -3.05),
          new THREE.Vector3(1.1, 1.25, -2.5),
          new THREE.Vector3(2.25, 0.92, -2.1),
          new THREE.Vector3(3.3, 0.45, -1.8),
        ],
        width: 0.15,
        mat: archBurgundyGlassMat,
        edgeColor: palette.ivoryWarm,
      },
    ];
    ribbonSpecs.forEach((spec, rIdx) => {
      const rCurve = new THREE.CatmullRomCurve3(spec.pts);
      const rGeo = track(createTranslucentRibbonGeo(rCurve, spec.width, 64));
      const rMesh = new THREE.Mesh(rGeo, spec.mat);
      const rRail = new THREE.Mesh(
        track(new THREE.TubeGeometry(rCurve, 48, 0.006, 6, false)),
        track(new THREE.MeshBasicMaterial({ color: spec.edgeColor, transparent: true, opacity: 0.55 }))
      );
      midDepthGroup.add(rMesh, rRail);
      decoRibbons.push({ mesh: rMesh, rail: rRail, mat: spec.mat, idx: rIdx });
    });

    // -------------------------------------------------------------------------
    // SYSTEM F: MARKET MOMENTUM — Sculpted Fluid Wave Arcs & Responsive Core
    // -------------------------------------------------------------------------
    const ribbonLanes = [
      { z: 1.8, y: -1.12, speed: 0.75 },
      { z: -0.35, y: -1.04, speed: -0.82 },
      { z: -2.4, y: -1.08, speed: 0.68 },
      { z: -5.1, y: -1.14, speed: -0.7 },
    ];
    const ribbonGeo = track(new THREE.PlaneGeometry(34, 1.15, isMobile ? 44 : 84, 4));
    const momentumUniformBoost = { value: 1.0 };

    const flowingRibbons = ribbonLanes.map((lane, idx) => {
      const mat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uLaneZ: { value: lane.z },
            uSpeed: { value: lane.speed },
            uAmpBoost: momentumUniformBoost,
            uTrail: { value: uTrailArr },
            uRipples: { value: uRipplesArr },
            uTealColor: { value: new THREE.Color(palette.tealBright) },
            uIvoryColor: { value: new THREE.Color(palette.ivory) },
          },
          vertexShader: RIBBON_FLUID_VERT,
          fragmentShader: RIBBON_FLUID_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: theme === 'light' ? THREE.NormalBlending : THREE.AdditiveBlending,
        })
      );
      const mesh = new THREE.Mesh(ribbonGeo, mat);
      mesh.rotation.x = -Math.PI / 2.25;
      mesh.position.set(1.5, lane.y, lane.z);
      if (idx === 1 || idx === 2) {
        mesh.userData.interactiveObj = {
          id: 'momentum-wave',
          kind: 'momentum',
          system: 'Market Momentum',
          code: 'MOM-FIELD',
          title: 'Harmonic Momentum Wave',
          metric: 'Adaptive Volatility Regime',
          detail: 'Layered fluid momentum field accelerating with order-flow velocity & volatility.',
          focusPos: [2.2, -0.75, -1.6],
        };
        interactiveMeshes.push(mesh);
      }
      midDepthGroup.add(mesh);
      return { mesh, mat };
    });

    // -------------------------------------------------------------------------
    // EXISTING SYSTEM (PRESERVED): FLUID-COUPLED 3D BEVELED OHLC CANDLESTICKS
    // -------------------------------------------------------------------------
    const tierDefs = isMobile
      ? [
          { name: 'Foreground Session', count: 14, xMin: -8.5, xMax: 12.5, zBase: 1.55, zWave: 0.35, yFloor: -1.48, baseY: -0.25, wScale: 1.05, hMult: 0.85, group: fgDepthGroup },
          { name: 'Primary Market', count: 28, xMin: -10.5, xMax: 14.5, zBase: -2.05, zWave: 0.65, yFloor: -1.48, baseY: 0.32, wScale: 1.0, hMult: 0.98, group: midDepthGroup },
          { name: 'Horizon Session', count: 24, xMin: -14.0, xMax: 17.5, zBase: -7.2, zWave: 0.55, yFloor: -1.5, baseY: 0.75, wScale: 0.78, hMult: 0.85, group: bgDepthGroup },
        ]
      : [
          { name: 'Foreground Session', count: 20, xMin: -9.5, xMax: 13.5, zBase: 1.6, zWave: 0.4, yFloor: -1.48, baseY: -0.28, wScale: 1.08, hMult: 0.88, group: fgDepthGroup },
          { name: 'Primary Market', count: 48, xMin: -11.5, xMax: 15.5, zBase: -2.05, zWave: 0.72, yFloor: -1.48, baseY: 0.34, wScale: 1.0, hMult: 1.0, group: midDepthGroup },
          { name: 'Horizon Session', count: 38, xMin: -14.5, xMax: 18.0, zBase: -7.4, zWave: 0.6, yFloor: -1.5, baseY: 0.78, wScale: 0.76, hMult: 0.88, group: bgDepthGroup },
        ];

    const totalCandles = tierDefs.reduce((acc, t) => acc + t.count, 0);
    const midTier = tierDefs[1];

    const bullBodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.bullColor,
        emissive: palette.bullEdge,
        emissiveIntensity: 0.16,
        metalness: 0.38,
        roughness: 0.24,
        clearcoat: 0.7,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.25,
      })
    );
    const bearBodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.bearColor,
        emissive: palette.bearEdge,
        emissiveIntensity: 0.16,
        metalness: 0.38,
        roughness: 0.26,
        clearcoat: 0.68,
        clearcoatRoughness: 0.18,
        envMapIntensity: 1.25,
      })
    );
    const wickMat = track(
      new THREE.MeshStandardMaterial({
        color: palette.champagne,
        metalness: 0.9,
        roughness: 0.2,
        envMapIntensity: 1.25,
      })
    );
    const volColMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.24,
        roughness: 0.32,
        transmission: 0.36,
        ior: 1.44,
        clearcoat: 0.55,
        transparent: true,
        opacity: 0.64,
      })
    );

    const cBodyGeo = track(createBeveledCandleGeo(0.15, 0.15));
    const cWickGeo = track(new THREE.CylinderGeometry(0.0085, 0.0085, 1, 10));
    const cVolGeo = track(new THREE.BoxGeometry(0.125, 1, 0.125));
    const hitBoxGeo = track(new THREE.BoxGeometry(0.24, 1, 0.24));

    const tierMeshes = tierDefs.map((tier) => {
      const bullBody = new THREE.InstancedMesh(cBodyGeo, bullBodyMat, tier.count);
      const bearBody = new THREE.InstancedMesh(cBodyGeo, bearBodyMat, tier.count);
      const wick = new THREE.InstancedMesh(cWickGeo, wickMat, tier.count);
      const volume = new THREE.InstancedMesh(cVolGeo, volColMat, tier.count);
      const hitProxy = new THREE.InstancedMesh(hitBoxGeo, invisibleHitMat, tier.count);

      [bullBody, bearBody, wick, volume].forEach((m) => {
        m.castShadow = true;
        m.receiveShadow = true;
      });
      [bullBody, bearBody, wick, volume, hitProxy].forEach((m) => {
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        tier.group.add(m);
      });
      for (let i = 0; i < tier.count; i++) {
        volume.setColorAt(i, new THREE.Color(palette.bullColor));
      }
      if (volume.instanceColor) volume.instanceColor.needsUpdate = true;

      return { tier, bullBody, bearBody, wick, volume, hitProxy };
    });

    const candlePositions = Array.from({ length: totalCandles }, () => new THREE.Vector3());
    const candleMeta = Array.from({ length: totalCandles }, (_, idx) => ({
      id: `candle-${idx}`,
      code: `BAR-${String(idx + 1).padStart(2, '0')}`,
      tierName: '',
      isBull: true,
      regime: 'Equilibrium',
    }));

    // -------------------------------------------------------------------------
    // SYSTEM D: PRICE TRAJECTORY — Evolving 3D Pathway + 5 Interactive Waypoints
    // -------------------------------------------------------------------------
    const midClosePts = Array.from({ length: midTier.count }, () => new THREE.Vector3());
    const maPositions = new Float32Array(midTier.count * 3);
    const maGeo = track(new THREE.BufferGeometry());
    maGeo.setAttribute('position', new THREE.BufferAttribute(maPositions, 3));
    const maLineMat = track(
      new THREE.LineBasicMaterial({
        color: palette.champagne,
        transparent: true,
        opacity: 0.72,
      })
    );
    const maLine = new THREE.Line(maGeo, maLineMat);
    midDepthGroup.add(maLine);

    const wpGeo = track(new THREE.OctahedronGeometry(0.105, 0));
    const wpBracketGeo = track(new THREE.BoxGeometry(0.24, 0.024, 0.24));
    const wpBracketEdges = track(new THREE.EdgesGeometry(wpBracketGeo));
    const wpHitGeo = track(new THREE.SphereGeometry(0.28, 12, 12));

    const trajectoryWaypoints = TRAJECTORY_POINTS.map((tp) => {
      const wpMat = track(
        new THREE.MeshStandardMaterial({
          color: palette.ivoryWarm,
          emissive: palette.teal,
          emissiveIntensity: 0.42,
          metalness: 0.85,
          roughness: 0.16,
        })
      );
      const group = new THREE.Group();
      const gem = new THREE.Mesh(wpGeo, wpMat);
      gem.castShadow = true;
      const caliper = new THREE.LineSegments(wpBracketEdges, track(new THREE.LineBasicMaterial({ color: palette.navyDark, transparent: true, opacity: 0.85 })));
      const hitMesh = new THREE.Mesh(wpHitGeo, invisibleHitMat);
      hitMesh.userData.interactiveObj = {
        id: tp.id,
        kind: 'trajectory',
        system: 'Price Trajectory',
        code: tp.code,
        title: tp.title,
        metric: tp.metric,
        detail: tp.detail,
        candleIdx: tp.candleIdx,
        getFocusPos: () => {
          const p = midClosePts[Math.min(tp.candleIdx, midClosePts.length - 1)];
          return [p.x, p.y, p.z];
        },
      };
      interactiveMeshes.push(hitMesh);
      group.add(gem, caliper, hitMesh);
      midDepthGroup.add(group);
      return { def: tp, group, gem, ring: caliper, wpMat };
    });

    // Support & Resistance Rails
    const srRailGeo = track(new THREE.BoxGeometry(30.0, 0.011, 0.02));
    const resistanceRail = new THREE.Mesh(
      srRailGeo,
      track(new THREE.MeshStandardMaterial({ color: palette.bearColor, metalness: 0.82, roughness: 0.24, transparent: true, opacity: 0.65 }))
    );
    resistanceRail.position.set(1.5, 1.85, -2.05);

    const supportRail = new THREE.Mesh(
      srRailGeo,
      track(new THREE.MeshStandardMaterial({ color: palette.teal, metalness: 0.82, roughness: 0.24, transparent: true, opacity: 0.7 }))
    );
    supportRail.position.set(1.5, -0.3, -2.05);
    midDepthGroup.add(resistanceRail, supportRail);

    // -------------------------------------------------------------------------
    // SYSTEM B: ORDER FLOW & DETAILED CENTRAL MATCHING ENGINE MECHANISM
    // -------------------------------------------------------------------------
    const flowNodes = [];
    const flowBasePlinthGeo = track(new THREE.BoxGeometry(0.36, 0.04, 0.36));
    const flowNozzleCoreGeo = track(new THREE.OctahedronGeometry(0.115, 0));
    const flowYokeBarGeo = track(new THREE.BoxGeometry(0.38, 0.028, 0.028));
    const flowHitGeo = track(new THREE.SphereGeometry(0.4, 12, 12));
    let matchingEngine = null;

    ORDER_FLOW_DEFS.forEach((def) => {
      const anchor = new THREE.Group();
      anchor.position.set(...def.pos);
      const isBuy = def.bias === 'buy';
      const isSell = def.bias === 'sell';
      const isEq = def.bias === 'eq';
      const accentHex = isBuy ? palette.tealBright : isSell ? palette.bearColor : palette.ivoryWarm;

      const discMat = track(
        new THREE.MeshPhysicalMaterial({
          color: isEq ? palette.burgundyRich : palette.glassTint,
          metalness: 0.2,
          roughness: 0.1,
          transmission: 0.68,
          ior: 1.5,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.88,
        })
      );
      const coreMat = track(
        new THREE.MeshStandardMaterial({
          color: accentHex,
          emissive: isBuy ? palette.tealBright : isSell ? palette.burgundyRich : palette.teal,
          emissiveIntensity: 0.45,
          metalness: 0.86,
          roughness: 0.18,
        })
      );

      if (isEq) {
        // Detailed Central Matching-Engine Mechanism (No Saturn Rings)
        const enginePlinth = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.06, 0.54)), archDarkNavyMat);
        enginePlinth.position.y = -0.22;
        enginePlinth.castShadow = true;

        const pedColumn = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.38, 0.24)), archDarkNavyMat);
        pedColumn.position.y = -0.94;
        pedColumn.receiveShadow = true;

        // 4 architectural corner pilasters enclosing central crystal matching chamber
        const pilasterGeo = track(new THREE.BoxGeometry(0.036, 0.48, 0.036));
        [
          [-0.25, -0.2],
          [0.25, -0.2],
          [-0.25, 0.2],
          [0.25, 0.2],
        ].forEach(([px, pz]) => {
          const pil = new THREE.Mesh(pilasterGeo, archDarkNavyMat);
          pil.position.set(px, 0.02, pz);
          pil.castShadow = true;
          anchor.add(pil);
        });

        // Top & bottom champagne/ivory bridge beams
        const railGeo = track(new THREE.BoxGeometry(0.56, 0.026, 0.44));
        const topRail = new THREE.Mesh(railGeo, archIvoryTrimMat);
        topRail.position.y = 0.26;
        const botRail = new THREE.Mesh(railGeo, archDarkNavyMat);
        botRail.position.y = -0.21;

        // Central optical matching prism + vertical fill shuttle piston
        const enginePrism = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.34, 0.24)), discMat);
        enginePrism.castShadow = true;
        const prismFrame = new THREE.LineSegments(track(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.245, 0.345, 0.245))), track(new THREE.LineBasicMaterial({ color: palette.ivoryWarm })));
        enginePrism.add(prismFrame);

        const shuttlePiston = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.28, 0.075)), coreMat);

        // Reciprocating Bid (Aqua) & Ask (Burgundy) shutter blades sliding on horizontal rails
        const bladeGeo = track(new THREE.BoxGeometry(0.14, 0.22, 0.16));
        const bidBlade = new THREE.Mesh(bladeGeo, track(new THREE.MeshStandardMaterial({ color: palette.teal, emissive: palette.tealBright, emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.2 })));
        bidBlade.position.set(-0.22, 0.02, 0);
        const askBlade = new THREE.Mesh(bladeGeo, track(new THREE.MeshStandardMaterial({ color: palette.burgundyRich, emissive: palette.bearColor, emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.2 })));
        askBlade.position.set(0.22, 0.02, 0);

        const hitEngine = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.68, 0.68)), invisibleHitMat);
        hitEngine.userData.interactiveObj = {
          id: def.id,
          kind: 'flow',
          system: 'Central Matching Engine',
          code: 'ENGINE-EQ',
          title: 'Order-Book Matching Engine',
          metric: 'Bid / Ask Crossing Core',
          detail: 'Central institutional matching chamber pairing incoming buy & sell streams across zero-custody rails.',
          focusPos: def.pos,
        };
        interactiveMeshes.push(hitEngine);

        anchor.add(enginePlinth, pedColumn, topRail, botRail, enginePrism, shuttlePiston, bidBlade, askBlade, hitEngine);
        midDepthGroup.add(anchor);
        matchingEngine = { def, anchor, enginePrism, shuttlePiston, bidBlade, askBlade, coreMat, basePos: [...def.pos] };
      } else {
        // Rectangular architectural injector prism + chamfered dark navy yoke (No Saturn Rings)
        const base = new THREE.Mesh(flowBasePlinthGeo, archDarkNavyMat);
        base.castShadow = true;
        const crystalPrism = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.24, 0.22)), discMat);
        crystalPrism.position.y = 0.08;
        const coreCrystal = new THREE.Mesh(flowNozzleCoreGeo, coreMat);
        coreCrystal.position.y = 0.08;
        const yokeBar = new THREE.Mesh(flowYokeBarGeo, archIvoryTrimMat);
        yokeBar.position.y = 0.21;
        const pillarSupport = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, Math.abs(-1.45 - def.pos[1]), 0.055)), archDarkNavyMat);
        pillarSupport.position.y = (-1.45 - def.pos[1]) * 0.5;

        const hitSphere = new THREE.Mesh(flowHitGeo, invisibleHitMat);
        hitSphere.userData.interactiveObj = {
          id: def.id,
          kind: 'flow',
          system: def.system,
          code: def.code,
          title: def.title,
          metric: def.metric,
          detail: def.detail,
          focusPos: def.pos,
        };
        interactiveMeshes.push(hitSphere);

        anchor.add(base, crystalPrism, coreCrystal, yokeBar, pillarSupport, hitSphere);
        midDepthGroup.add(anchor);
        flowNodes.push({ def, anchor, crystalPrism, yokeBar, coreCrystal, coreMat, basePos: [...def.pos] });
      }
    });

    // Transparent Optical Glass Channels Carrying Buy/Sell Streams + Light Trails
    const streamConduits = [];
    const flowStreamSpecs = [
      { from: LIQUIDITY_POOL_DEFS[0].pos, to: ORDER_FLOW_DEFS[0].pos, yLift: 0.65, color: palette.tealBright, bias: 'buy' },
      { from: ORDER_FLOW_DEFS[0].pos, to: ORDER_FLOW_DEFS[2].pos, yLift: 0.52, color: palette.tealBright, bias: 'buy' },
      { from: LIQUIDITY_POOL_DEFS[1].pos, to: ORDER_FLOW_DEFS[1].pos, yLift: 0.72, color: palette.bearColor, bias: 'sell' },
      { from: ORDER_FLOW_DEFS[1].pos, to: ORDER_FLOW_DEFS[2].pos, yLift: 0.5, color: palette.burgundyRich, bias: 'sell' },
    ];
    const dirSlugGeo = track(new THREE.CapsuleGeometry(0.019, 0.085, 4, 8));
    dirSlugGeo.rotateX(Math.PI / 2);
    const trailSlugGeo = track(new THREE.CapsuleGeometry(0.012, 0.055, 4, 6));
    trailSlugGeo.rotateX(Math.PI / 2);

    const outerGlassChannelMat = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.ivoryWarm,
        metalness: 0.08,
        roughness: 0.06,
        transmission: 0.82,
        ior: 1.48,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );

    flowStreamSpecs.forEach((sp, sIdx) => {
      const a = new THREE.Vector3(sp.from[0], sp.from[1] + 0.18, sp.from[2]);
      const b = new THREE.Vector3(sp.to[0], sp.to[1] + 0.05, sp.to[2]);
      const mid = a.clone().lerp(b, 0.5);
      mid.y += sp.yLift;
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      const tubeMat = track(
        new THREE.MeshStandardMaterial({
          color: sp.color,
          emissive: sp.color,
          emissiveIntensity: 0.35,
          metalness: 0.85,
          roughness: 0.2,
          transparent: true,
          opacity: 0.58,
        })
      );
      // Outer transparent glass channel + inner luminous rail
      midDepthGroup.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(curve, 36, 0.044, 10, false)), outerGlassChannelMat),
        new THREE.Mesh(track(new THREE.TubeGeometry(curve, 36, 0.0085, 6, false)), tubeMat)
      );

      const slugMat = track(new THREE.MeshBasicMaterial({ color: sp.color }));
      const trailMat1 = track(new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.52 }));
      const trailMat2 = track(new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.25 }));
      for (let k = 0; k < 3; k++) {
        const slug = new THREE.Mesh(dirSlugGeo, slugMat);
        const trail1 = new THREE.Mesh(trailSlugGeo, trailMat1);
        const trail2 = new THREE.Mesh(trailSlugGeo, trailMat2);
        trail2.scale.setScalar(0.7);
        midDepthGroup.add(slug, trail1, trail2);
        streamConduits.push({
          mesh: slug,
          trail1,
          trail2,
          curve,
          tubeMat,
          bias: sp.bias,
          t: (k / 3 + sIdx * 0.17) % 1,
          speed: 0.3 + sIdx * 0.04,
        });
      }
    });

    // -------------------------------------------------------------------------
    // SYSTEM E: EXECUTION NETWORKS — Architectural Prism Gateways & Routing Flows
    // -------------------------------------------------------------------------
    const gateways = [];
    const gwSpindleGeo = track(new THREE.BoxGeometry(0.11, 0.54, 0.11));
    const gwCageGeo = track(new THREE.BoxGeometry(0.36, 0.3, 0.36));
    const gwCageEdges = track(new THREE.EdgesGeometry(gwCageGeo));
    const gwGlassBladeGeo = track(new THREE.BoxGeometry(0.28, 0.24, 0.04));

    GATEWAY_DEFS.forEach((def) => {
      const anchor = new THREE.Group();
      anchor.position.set(...def.pos);

      const gwAccentMat = track(
        new THREE.MeshStandardMaterial({
          color: palette.ivoryWarm,
          emissive: palette.tealBright,
          emissiveIntensity: 0.4,
          metalness: 0.86,
          roughness: 0.16,
        })
      );
      const gwGlassMat = track(
        new THREE.MeshPhysicalMaterial({
          color: palette.navyDark,
          metalness: 0.12,
          roughness: 0.08,
          transmission: 0.68,
          ior: 1.5,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.78,
        })
      );

      const spindle = new THREE.Mesh(gwSpindleGeo, archDarkNavyMat);
      spindle.castShadow = true;
      const sleeveCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.26, 0.2)), gwGlassMat);
      const glassBladeA = new THREE.Mesh(gwGlassBladeGeo, archBurgundyGlassMat);
      const glassBladeB = new THREE.Mesh(gwGlassBladeGeo, archAquaGlassMat);
      glassBladeB.rotation.y = Math.PI / 2;
      const bracketCage = new THREE.LineSegments(gwCageEdges, track(new THREE.LineBasicMaterial({ color: palette.ivoryWarm, transparent: true, opacity: 0.72 })));
      const crownTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.025, 0.24)), gwAccentMat);
      crownTrim.position.y = 0.28;

      const hitMesh = new THREE.Mesh(flowHitGeo, invisibleHitMat);
      hitMesh.userData.interactiveObj = {
        id: def.id,
        kind: 'gateway',
        system: def.system,
        code: def.code,
        title: def.title,
        metric: def.metric,
        detail: def.detail,
        focusPos: def.pos,
      };
      interactiveMeshes.push(hitMesh);

      const pylonSupport = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, Math.abs(-1.45 - def.pos[1]), 0.045)), archDarkNavyMat);
      pylonSupport.position.y = (-1.45 - def.pos[1]) * 0.5 - 0.14;

      anchor.add(spindle, sleeveCore, glassBladeA, glassBladeB, bracketCage, crownTrim, hitMesh, pylonSupport);
      midDepthGroup.add(anchor);
      gateways.push({ def, anchor, sleeve: sleeveCore, stator1: glassBladeA, stator2: glassBladeB, crownTrim, gwAccentMat, basePos: [...def.pos] });
    });

    // Interconnected Execution Routing Conduits linking Flow Nodes <-> Gateways
    const execRouteMat = track(
      new THREE.MeshStandardMaterial({
        color: palette.champagne,
        metalness: 0.88,
        roughness: 0.22,
        transparent: true,
        opacity: 0.42,
      })
    );
    const packetGeo = track(new THREE.SphereGeometry(0.026, 10, 10));
    const packetTealMat = track(new THREE.MeshBasicMaterial({ color: palette.tealBright }));
    const packetIvoryMat = track(new THREE.MeshBasicMaterial({ color: palette.ivory }));
    const execPackets = [];

    const routingCoords = [
      [ORDER_FLOW_DEFS[2].pos, GATEWAY_DEFS[0].pos],
      [ORDER_FLOW_DEFS[2].pos, GATEWAY_DEFS[1].pos],
      [ORDER_FLOW_DEFS[1].pos, GATEWAY_DEFS[1].pos],
      [ORDER_FLOW_DEFS[0].pos, GATEWAY_DEFS[2].pos],
      [GATEWAY_DEFS[0].pos, GATEWAY_DEFS[2].pos],
      [GATEWAY_DEFS[1].pos, GATEWAY_DEFS[2].pos],
    ];
    routingCoords.forEach(([pA, pB], idx) => {
      const a = new THREE.Vector3(...pA);
      const b = new THREE.Vector3(...pB);
      const mid = a.clone().lerp(b, 0.5);
      mid.y += 0.8 + (idx % 3) * 0.32;
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      midDepthGroup.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(curve, 36, 0.0085, 6, false)), execRouteMat)
      );
      for (let k = 0; k < 2; k++) {
        const pkt = new THREE.Mesh(packetGeo, k === 0 ? packetTealMat : packetIvoryMat);
        midDepthGroup.add(pkt);
        execPackets.push({
          mesh: pkt,
          curve,
          t: (idx * 0.14 + k * 0.5) % 1,
          speed: 0.25 + (idx % 4) * 0.045,
        });
      }
    });

    // -------------------------------------------------------------------------
    // 4. UNIFIED INTERACTION ENGINE (Fluid Wakes, Pressure Waves & Raycasting)
    // -------------------------------------------------------------------------
    const pointerNDC = new THREE.Vector2(0, 0);
    const smoothPointer = { x: 0, y: 0 };
    const camState = {
      pos: new THREE.Vector3(...DEFAULT_CAMERA.camPos),
      lookAt: new THREE.Vector3(...DEFAULT_CAMERA.lookAt),
      dragYaw: 0,
      dragPitch: 0,
      dragging: false,
      movedDist: 0,
      lastX: 0,
      lastY: 0,
    };
    const raycaster = new THREE.Raycaster();
    const fluidPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.36);
    const probeHit = new THREE.Vector3();
    let prevProbeX = null;
    let prevProbeZ = null;
    let trailCooldown = 0;
    let pointerInside = false;
    const hoveredObjId = null;
    const hoveredCandleId = null;
    const clickedCandleId = null;

    const syncCursor = () => {
      container.style.cursor = 'default';
    };
    syncCursor();

    const spawnRipple = (wx, wz, strength = 1.0) => {
      const rp = rippleState[rippleHead];
      rp.x = wx;
      rp.z = wz;
      rp.r = 0.1;
      rp.st = strength;
      rippleHead = (rippleHead + 1) % RIPPLE_LEN;
    };

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerNDC.set(nx, ny);
      pointerInside = true;

      if (camState.dragging) {
        const dx = e.clientX - camState.lastX;
        const dy = e.clientY - camState.lastY;
        camState.movedDist += Math.abs(dx) + Math.abs(dy);
        camState.dragYaw = Math.max(-0.85, Math.min(0.85, camState.dragYaw + dx * 0.0038));
        camState.dragPitch = Math.max(-0.4, Math.min(0.45, camState.dragPitch + dy * 0.003));
        camState.lastX = e.clientX;
        camState.lastY = e.clientY;
      }
    };

    const handlePointerDown = (e) => {
      camState.dragging = true;
      camState.movedDist = 0;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      syncCursor();
    };

    const handlePointerUp = () => {
      if (camState.dragging && camState.movedDist < 6) {
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(fluidPlane, probeHit)) {
          spawnRipple(probeHit.x, probeHit.z, 1.35);
        }
      }
      camState.dragging = false;
      syncCursor();
    };

    const handlePointerLeave = () => {
      pointerInside = false;
      camState.dragging = false;
      prevProbeX = null;
      prevProbeZ = null;
      syncCursor();
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      requestAnimationFrame(() => {
        for (const entry of entries) {
          const w = Math.max(entry.contentRect.width, 280);
          const h = Math.max(entry.contentRect.height, 360);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      });
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.04 }
    );
    visObserver.observe(container);

    const bullColColor = new THREE.Color(palette.bullColor);
    const bearColColor = new THREE.Color(palette.bearColor);
    const zeroDummyMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    const candleDummy = new THREE.Object3D();
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const tmpVec = new THREE.Vector3();

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let lastAutoWaveTs = 0;
    let autoWaveTurn = 0;

    const tierOffsets = [];
    let accOffset = 0;
    tierDefs.forEach((t) => {
      tierOffsets.push(accOffset);
      accOffset += t.count;
    });

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      smoothPointer.x += ((pointerInside ? pointerNDC.x : 0) - smoothPointer.x) * 0.075;
      smoothPointer.y += ((pointerInside ? pointerNDC.y : 0) - smoothPointer.y) * 0.075;

      fgDepthGroup.position.x = smoothPointer.x * 0.48;
      fgDepthGroup.position.y = smoothPointer.y * 0.22;
      bgDepthGroup.position.x = -smoothPointer.x * 0.42;
      bgDepthGroup.position.y = -smoothPointer.y * 0.16;

      const act = null;
      const baseCfg = DEFAULT_CAMERA;

      tmpPos.set(
        baseCfg.camPos[0] + smoothPointer.x * 1.95 - Math.sin(camState.dragYaw) * 4.2,
        baseCfg.camPos[1] + smoothPointer.y * 1.1 + camState.dragPitch * 2.8,
        baseCfg.camPos[2] + (1 - Math.cos(camState.dragYaw)) * 2.0 - Math.abs(smoothPointer.x) * 0.35
      );
      tmpLook.set(
        baseCfg.lookAt[0] + smoothPointer.x * 0.42,
        baseCfg.lookAt[1] + smoothPointer.y * 0.26,
        baseCfg.lookAt[2]
      );

      camState.pos.lerp(tmpPos, 0.065);
      camState.lookAt.lerp(tmpLook, 0.065);
      camera.position.copy(camState.pos);
      camera.lookAt(camState.lookAt);

      // Update continuous fluid wakes from mouse speed & direction
      trailCooldown -= dt;
      if (pointerInside) {
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(fluidPlane, probeHit)) {
          const clampedX = Math.max(-15, Math.min(18, probeHit.x));
          const clampedZ = Math.max(-11, Math.min(7, probeHit.z));
          const vx = prevProbeX !== null ? (clampedX - prevProbeX) / Math.max(dt, 0.008) : 0;
          const vz = prevProbeZ !== null ? (clampedZ - prevProbeZ) / Math.max(dt, 0.008) : 0;
          const moveDist = Math.hypot(vx * dt, vz * dt);

          if (moveDist > 0.06 || trailCooldown <= 0) {
            const node = trailState[trailHead];
            node.x = clampedX;
            node.z = clampedZ;
            const speed = Math.min(10, Math.hypot(vx, vz));
            node.s = Math.min(0.75, 0.35 + speed * 0.04);
            node.vx = Math.max(-8, Math.min(8, vx));
            node.vz = Math.max(-8, Math.min(8, vz));
            trailHead = (trailHead + 1) % TRAIL_LEN;
            trailCooldown = 0.038;
          }
          prevProbeX = clampedX;
          prevProbeZ = clampedZ;
        }
      }

      let totalFluidEnergy = 0;
      for (let i = 0; i < TRAIL_LEN; i++) {
        const tr = trailState[i];
        tr.s *= Math.exp(-dt * 1.45);
        tr.vx *= 0.94;
        tr.vz *= 0.94;
        uTrailArr[i].set(tr.x, tr.z, tr.s);
        uTrailVelArr[i].set(tr.vx, tr.vz);
        totalFluidEnergy += tr.s;
      }

      for (let j = 0; j < RIPPLE_LEN; j++) {
        const rp = rippleState[j];
        if (rp.st > 0.004) {
          rp.r += dt * 4.8;
          rp.st *= Math.exp(-dt * 1.05);
          totalFluidEnergy += rp.st;
        } else {
          rp.st = 0;
        }
        uRipplesArr[j].set(rp.x, rp.z, rp.r, rp.st);
      }

      liquidUniforms.uTime.value = elapsed;

      // Momentum Wave Amplification when Momentum Object is active
      const momTarget = act?.kind === 'momentum' ? 1.55 : hoveredObjId === 'momentum-wave' ? 1.28 : 1.0;
      momentumUniformBoost.value += (momTarget - momentumUniformBoost.value) * 0.07;
      flowingRibbons.forEach((rb) => {
        rb.mat.uniforms.uTime.value = elapsed;
      });

      // Autonomous propagating pressure waves from Matching Engine & Liquidity Pools
      if (elapsed - lastAutoWaveTs > 3.4) {
        lastAutoWaveTs = elapsed;
        const waveOrigins = [
          [ORDER_FLOW_DEFS[2].pos[0], ORDER_FLOW_DEFS[2].pos[2]],
          [LIQUIDITY_POOL_DEFS[0].pos[0], LIQUIDITY_POOL_DEFS[0].pos[2]],
          [LIQUIDITY_POOL_DEFS[1].pos[0], LIQUIDITY_POOL_DEFS[1].pos[2]],
        ];
        const [wx, wz] = waveOrigins[autoWaveTurn % waveOrigins.length];
        autoWaveTurn++;
        spawnRipple(wx, wz, 0.72);
      }

      // Compute Institutional Buy/Sell Dominance driving candlesticks & shutters progressively
      let flowInteractBias = 0;
      if (hoveredObjId === 'flow-buy' || act?.id === 'flow-buy' || hoveredObjId === 'pool-bid' || act?.id === 'pool-bid') {
        flowInteractBias = 0.65;
      } else if (hoveredObjId === 'flow-sell' || act?.id === 'flow-sell' || hoveredObjId === 'pool-ask' || act?.id === 'pool-ask') {
        flowInteractBias = -0.65;
      }
      const dominance = Math.max(-1, Math.min(1, Math.sin(elapsed * 0.44) * 0.58 + Math.cos(elapsed * 0.25) * 0.42 + flowInteractBias));

      // Horizon Architectural Glass Fins & Curved System Ribbons
      horizonFins.forEach((hf) => {
        hf.group.position.y = hf.baseY + Math.sin(elapsed * 0.55 + hf.phase) * 0.06;
      });
      decoRibbons.forEach((dr) => {
        dr.mat.emissiveIntensity = 0.14 + totalFluidEnergy * 0.16 + Math.abs(dominance) * 0.1;
      });

      // Animate SYSTEM A: Decapped 3D QFP Microprocessor Chips + Layered Depth Strata
      liquidityPools.forEach((pool) => {
        const f = evaluateFluidHeightCPU(pool.def.pos[0], pool.def.pos[2], elapsed, trailState, rippleState);
        const isHov = hoveredObjId === pool.def.id;
        const isAct = act?.id === pool.def.id;
        const isBid = pool.def.side === 'bid';
        const sideDom = isBid ? Math.max(0, dominance) : Math.max(0, -dominance);
        pool.group.position.y = pool.def.pos[1] + f.h * 0.42;
        pool.group.rotation.x = f.shearZ * 0.35;
        pool.group.rotation.z = -f.shearX * 0.35;
        pool.group.scale.setScalar(isAct ? 1.14 : isHov ? 1.07 : 1.0 + f.energy * 0.1);
        pool.glassMat.emissiveIntensity = isAct ? 0.45 : isHov ? 0.28 : 0.1;
        pool.cavityMat.emissiveIntensity = isAct ? 0.55 : isHov ? 0.38 : 0.2 + f.energy * 0.25 + sideDom * 0.18;
        pool.traceMat.emissiveIntensity = isAct ? 0.65 : isHov ? 0.42 : 0.2 + f.energy * 0.22;
        pool.depthPlates.forEach((dp) => {
          const expand = isAct ? 1.24 : isHov ? 1.14 : 1.0 + sideDom * 0.16 + f.energy * 0.1;
          dp.mesh.position.y = dp.baseY * expand + Math.sin(elapsed * 1.4 + dp.tier * 0.9) * 0.015;
          dp.mat.emissiveIntensity = isAct ? 0.62 : isHov ? 0.44 : 0.16 + sideDom * 0.22;
        });
      });

      // Animate Candlesticks (Preserved OHLC Structure + Progressive Buying/Selling Dominance)
      for (let tierIdx = 0; tierIdx < tierMeshes.length; tierIdx++) {
        const tm = tierMeshes[tierIdx];
        const tier = tm.tier;
        const baseGlobal = tierOffsets[tierIdx];

        for (let i = 0; i < tier.count; i++) {
          const u = i / Math.max(tier.count - 1, 1);
          const cx = tier.xMin + u * (tier.xMax - tier.xMin);
          const cz = tier.zBase + Math.sin(u * Math.PI * 1.2 + tierIdx * 0.8) * tier.zWave;

          const fluid = evaluateFluidHeightCPU(cx, cz, elapsed, trailState, rippleState);
          const fluidLift = fluid.h * 0.45;

          const macroTrend = Math.sin(u * 5.2 - elapsed * 0.18 + tierIdx * 1.1) * 0.62;
          const swing = Math.cos(u * 11.4 + elapsed * 0.25 + tierIdx * 0.7) * 0.32;
          const breakout = Math.pow(Math.max(0, Math.sin(u * 3.8 - elapsed * 0.19 + tierIdx * 0.9)), 2.2) * 0.92;
          const noiseCandle = Math.sin(i * 12.9898 + tierIdx * 78.233) * 0.18;
          const domWaveShift = dominance * (0.2 + 0.14 * Math.sin(u * 4.5 + tierIdx));

          const basePrice = tier.baseY + (macroTrend + swing + breakout + noiseCandle) * tier.hMult + fluidLift + domWaveShift * 0.35;
          const barSeed = Math.sin(i * 4.31 + elapsed * 0.26 + tierIdx * 2.1);
          const impulse = Math.cos(i * 2.17 - elapsed * 0.31 + tierIdx);
          const delta = (barSeed * 0.42 + impulse * 0.34 + domWaveShift) * tier.hMult;

          const openY = basePrice - delta * 0.5;
          const closeY = basePrice + delta * 0.5;
          const isBull = closeY >= openY;
          const bodyH = Math.max(0.08, Math.abs(closeY - openY) * (1 + fluid.energy * 0.14));
          const bodyMidY = (openY + closeY) * 0.5;

          const upperShadow = (0.14 + Math.abs(Math.sin(i * 3.7 + elapsed * 0.22 + tierIdx)) * 0.44) * tier.hMult;
          const lowerShadow = (0.12 + Math.abs(Math.cos(i * 5.1 - elapsed * 0.2 + tierIdx)) * 0.4) * tier.hMult;
          const lowY = Math.min(openY, closeY) - lowerShadow;
          const highY = Math.max(openY, closeY) + upperShadow;
          const wickH = Math.max(0.22, highY - lowY);
          const wickMidY = (highY + lowY) * 0.5;

          const gId = baseGlobal + i;
          const isHovBar = hoveredCandleId === gId;
          const isSelBar = clickedCandleId === gId;
          const hoverBoost = isSelBar ? 1.28 : isHovBar ? 1.22 : 1.0 + fluid.energy * 0.1;

          candlePositions[gId].set(cx, bodyMidY, cz);
          candleMeta[gId].tierName = tier.name;
          candleMeta[gId].isBull = isBull;
          candleMeta[gId].regime = highY > 1.8 ? (isBull ? 'Breakout Surge' : 'Supply Rejection') : isBull ? 'Bid Drive' : 'Pullback';

          if (tierIdx === 1) {
            midClosePts[i].set(cx, closeY, cz);
          }

          candleDummy.position.set(cx, bodyMidY, cz);
          candleDummy.rotation.set(fluid.shearZ * 0.35, 0, -fluid.shearX * 0.35);
          candleDummy.scale.set(tier.wScale * hoverBoost, bodyH, tier.wScale * hoverBoost);
          candleDummy.updateMatrix();

          if (isBull) {
            tm.bullBody.setMatrixAt(i, candleDummy.matrix);
            tm.bearBody.setMatrixAt(i, zeroDummyMatrix);
          } else {
            tm.bearBody.setMatrixAt(i, candleDummy.matrix);
            tm.bullBody.setMatrixAt(i, zeroDummyMatrix);
          }

          candleDummy.position.set(cx, wickMidY, cz);
          candleDummy.scale.set(tier.wScale * (isHovBar || isSelBar ? 1.25 : 1.0), wickH, tier.wScale);
          candleDummy.updateMatrix();
          tm.wick.setMatrixAt(i, candleDummy.matrix);

          const volH = Math.max(0.12, Math.min(0.95, (bodyH * 0.55 + (upperShadow + lowerShadow) * 0.3) * tier.wScale * (1 + fluid.energy * 0.18)));
          candleDummy.position.set(cx, tier.yFloor + fluidLift * 0.5 + volH * 0.5, cz);
          candleDummy.rotation.set(0, 0, 0);
          candleDummy.scale.set(tier.wScale * hoverBoost, volH, tier.wScale * hoverBoost);
          candleDummy.updateMatrix();
          tm.volume.setMatrixAt(i, candleDummy.matrix);
          tm.volume.setColorAt(i, isBull ? bullColColor : bearColColor);

          candleDummy.position.set(cx, wickMidY, cz);
          candleDummy.scale.set(tier.wScale * 1.2, Math.max(bodyH + 0.3, wickH), tier.wScale * 1.2);
          candleDummy.updateMatrix();
          tm.hitProxy.setMatrixAt(i, candleDummy.matrix);
        }

        tm.bullBody.instanceMatrix.needsUpdate = true;
        tm.bearBody.instanceMatrix.needsUpdate = true;
        tm.wick.instanceMatrix.needsUpdate = true;
        tm.volume.instanceMatrix.needsUpdate = true;
        tm.hitProxy.instanceMatrix.needsUpdate = true;
        if (tm.volume.instanceColor) tm.volume.instanceColor.needsUpdate = true;
      }

      // Sync SYSTEM D: Price Trajectory Curve + Interactive Waypoints
      const maAttr = maGeo.attributes.position;
      for (let i = 0; i < midTier.count; i++) {
        const pt = midClosePts[i];
        maAttr.setXYZ(i, pt.x, pt.y, pt.z);
      }
      maAttr.needsUpdate = true;

      trajectoryWaypoints.forEach((wp) => {
        const pt = midClosePts[Math.min(wp.def.candleIdx, midClosePts.length - 1)];
        wp.group.position.copy(pt);
        const isHov = hoveredObjId === wp.def.id;
        const isAct = act?.id === wp.def.id;
        wp.gem.scale.setScalar(isAct ? 1.55 : isHov ? 1.38 : 1.0);
        wp.ring.rotation.z += dt * (isAct || isHov ? 2.2 : 0.7);
        wp.ring.scale.setScalar(isAct ? 1.65 : isHov ? 1.35 : 1.0);
        wp.wpMat.emissiveIntensity = isAct ? 1.15 : isHov ? 0.8 : 0.42;
      });

      resistanceRail.position.y = 1.85 + Math.sin(elapsed * 0.3) * 0.05;
      supportRail.position.y = -0.3 + Math.cos(elapsed * 0.3) * 0.05;

      // Animate SYSTEM B: Order Flow Units, Central Matching Engine & Transparent Conduits with Light Trails
      flowNodes.forEach((fn) => {
        const bf = evaluateFluidHeightCPU(fn.basePos[0], fn.basePos[2], elapsed, trailState, rippleState);
        fn.anchor.position.y = fn.basePos[1] + bf.h * 0.32;
        const isHov = hoveredObjId === fn.def.id;
        const isAct = act?.id === fn.def.id;
        const targetS = isAct ? 1.32 : isHov ? 1.22 : 1.0 + bf.energy * 0.14;
        fn.crystalPrism.scale.lerp(tmpVec.set(targetS, targetS, targetS), 0.12);
        fn.yokeBar.rotation.y += dt * (isAct || isHov ? 1.6 : 0.42 + bf.energy * 0.5);
        fn.coreCrystal.rotation.y -= dt * (isAct || isHov ? 2.1 : 0.75);
        fn.coreMat.emissiveIntensity = isAct ? 1.25 : isHov ? 0.95 : 0.45 + bf.energy * 0.35;
      });

      if (matchingEngine) {
        const ef = evaluateFluidHeightCPU(matchingEngine.basePos[0], matchingEngine.basePos[2], elapsed, trailState, rippleState);
        const isHovEq = hoveredObjId === matchingEngine.def.id;
        const isActEq = act?.id === matchingEngine.def.id;
        matchingEngine.anchor.position.y = matchingEngine.basePos[1] + ef.h * 0.24;
        const stroke = 0.065 + Math.abs(Math.sin(elapsed * 2.1)) * 0.055;
        matchingEngine.bidBlade.position.x = -(0.16 + stroke * (1 - dominance * 0.35));
        matchingEngine.askBlade.position.x = 0.16 + stroke * (1 + dominance * 0.35);
        matchingEngine.shuttlePiston.position.y = Math.sin(elapsed * 3.4) * 0.085;
        matchingEngine.enginePrism.scale.setScalar(isActEq ? 1.24 : isHovEq ? 1.14 : 1.0 + ef.energy * 0.1);
        matchingEngine.coreMat.emissiveIntensity = isActEq ? 1.35 : isHovEq ? 1.05 : 0.55 + Math.abs(dominance) * 0.35;
      }

      const activeFlowBias = act?.kind === 'flow' ? (act.id === 'flow-buy' ? 'buy' : act.id === 'flow-sell' ? 'sell' : 'all') : null;
      streamConduits.forEach((sc) => {
        const domSpeed = sc.bias === 'buy' ? 1.0 + Math.max(0, dominance) * 0.55 : 1.0 + Math.max(0, -dominance) * 0.55;
        const boost = (activeFlowBias === 'all' || activeFlowBias === sc.bias ? 2.1 : 1.0 + Math.min(0.8, totalFluidEnergy * 0.15)) * domSpeed;
        sc.t = (sc.t + sc.speed * boost * dt) % 1;
        sc.curve.getPointAt(sc.t, sc.mesh.position);
        const tangent = sc.curve.getTangentAt(sc.t, tmpVec);
        sc.mesh.lookAt(sc.mesh.position.clone().add(tangent));

        const t1 = (sc.t - 0.032 + 1) % 1;
        sc.curve.getPointAt(t1, sc.trail1.position);
        sc.trail1.lookAt(sc.trail1.position.clone().add(sc.curve.getTangentAt(t1, tmpVec)));

        const t2 = (sc.t - 0.064 + 1) % 1;
        sc.curve.getPointAt(t2, sc.trail2.position);
        sc.trail2.lookAt(sc.trail2.position.clone().add(sc.curve.getTangentAt(t2, tmpVec)));

        sc.tubeMat.emissiveIntensity = activeFlowBias === sc.bias ? 0.95 : 0.32 + domSpeed * 0.15;
      });

      // Animate SYSTEM E: Architectural Execution Gateways & Transaction Bursts
      burstEnergyRef.current = Math.max(0, burstEnergyRef.current - dt * 0.9);
      const gwSpeedMult = 1.0 + burstEnergyRef.current + (act?.kind === 'gateway' ? 1.4 : 0);
      gateways.forEach((gw) => {
        const bf = evaluateFluidHeightCPU(gw.basePos[0], gw.basePos[2], elapsed, trailState, rippleState);
        gw.anchor.position.y = gw.basePos[1] + bf.h * 0.28;
        const isHov = hoveredObjId === gw.def.id;
        const isAct = act?.id === gw.def.id;
        gw.stator1.rotation.y += dt * 0.45 * gwSpeedMult;
        gw.stator2.rotation.y -= dt * 0.38 * gwSpeedMult;
        gw.crownTrim.position.y = 0.28 + Math.sin(elapsed * 2.2) * 0.025;
        gw.sleeve.scale.lerp(tmpVec.set(isAct ? 1.28 : isHov ? 1.18 : 1.0, 1, isAct ? 1.28 : isHov ? 1.18 : 1.0), 0.12);
        gw.gwAccentMat.emissiveIntensity = isAct ? 1.2 : isHov ? 0.85 : 0.4 + burstEnergyRef.current * 0.35;
      });

      const energyBoost = (1.0 + Math.min(1.6, totalFluidEnergy * 0.22)) * gwSpeedMult;
      for (const ep of execPackets) {
        ep.t = (ep.t + ep.speed * energyBoost * dt) % 1;
        ep.curve.getPointAt(ep.t, ep.mesh.position);
      }
      execRouteMat.opacity += ((energyBoost > 1.35 ? 0.78 : 0.4) - execRouteMat.opacity) * 0.08;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointerleave', handlePointerLeave);
      disposables.forEach((d) => d && typeof d.dispose === 'function' && d.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      {webglError ? (
        <div className="w-full h-full flex items-center justify-center p-6">
          <div className="glass-card p-6 rounded-2xl max-w-sm text-center">
            <div className="text-xs font-mono uppercase tracking-widest text-[#2DD4BF]">
              WebGL Acceleration Required
            </div>
            <p className="text-xs text-slate-300 mt-2">
              Enable hardware acceleration to explore Qypulse's 3D Institutional Market World.
            </p>
          </div>
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full" />
      )}

      {/* Left-edge readability vignette behind hero typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'light'
              ? 'linear-gradient(90deg, rgba(248,250,252,0.88) 0%, rgba(248,250,252,0.52) 36%, rgba(248,250,252,0.04) 68%, rgba(248,250,252,0) 100%)'
              : theme === 'hunter'
              ? 'linear-gradient(90deg, rgba(30,56,35,0.88) 0%, rgba(30,56,35,0.50) 38%, rgba(30,56,35,0.04) 70%, rgba(30,56,35,0) 100%)'
              : theme === 'firmament'
              ? 'linear-gradient(90deg, rgba(8,13,30,0.88) 0%, rgba(8,13,30,0.50) 38%, rgba(8,13,30,0.04) 70%, rgba(8,13,30,0) 100%)'
              : 'linear-gradient(90deg, rgba(41,11,16,0.88) 0%, rgba(41,11,16,0.50) 38%, rgba(41,11,16,0.04) 70%, rgba(41,11,16,0) 100%)',
        }}
      />

    </div>
  );
}
