import * as THREE from 'three';
import { TexturePattern } from '@/src/types/furniture';

export interface TextureBundle {
  map?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  /** When true, base albedo color is baked into `map` so light mineral veins/flecks remain crisp on dark stone. */
  bakeBaseColor?: boolean;
}

const textureCache = new Map<string, TextureBundle>();
const MAX_CACHE_ENTRIES = 32;
let radialGlowTexture: THREE.CanvasTexture | null = null;

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function configureTexture(
  tex: THREE.CanvasTexture,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createPrng(seedInit: number) {
  let seed = seedInit % 2147483647;
  if (seed <= 0) seed += 2147483646;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 34, g: 36, b: 38 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function getRelativeLuminance(hex?: string): number {
  if (!hex) return 1;
  const { r, g, b } = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function buildBrushedMetal(): TextureBundle {
  const size = 512;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  // Neutral near-white albedo so metallic tint remains faithful
  aCtx.fillStyle = '#fafafa';
  aCtx.fillRect(0, 0, size, size);

  // Roughness centered near ~0.92 so material.roughness stays physically accurate
  rCtx.fillStyle = '#ebebeb';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = createPrng(1337);

  for (let i = 0; i < 3200; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 45 + rand() * 260;
    const v = Math.floor(232 + rand() * 23);
    const rv = Math.floor(214 + rand() * 41);
    const bv = Math.floor(110 + rand() * 36);
    const width = 0.45 + rand() * 0.9;

    aCtx.strokeStyle = `rgba(${v},${v},${v},0.16)`;
    aCtx.lineWidth = width;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + len, y);
    aCtx.stroke();
    if (x + len > size) {
      aCtx.beginPath();
      aCtx.moveTo(x - size, y);
      aCtx.lineTo(x + len - size, y);
      aCtx.stroke();
    }

    rCtx.strokeStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rCtx.lineWidth = width;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + len, y);
    rCtx.stroke();
    if (x + len > size) {
      rCtx.beginPath();
      rCtx.moveTo(x - size, y);
      rCtx.lineTo(x + len - size, y);
      rCtx.stroke();
    }

    bCtx.strokeStyle = `rgba(${bv},${bv},${bv},0.24)`;
    bCtx.lineWidth = width;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + len, y);
    bCtx.stroke();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, 1.4, 1.4),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1.4, 1.4),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, 1.4, 1.4),
  };
}

function buildPowderCoat(): TextureBundle {
  const size = 512;
  const [roughCanvas, rCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  const rData = rCtx.createImageData(size, size);
  const bData = bCtx.createImageData(size, size);
  const rand = createPrng(4201);

  for (let i = 0; i < rData.data.length; i += 4) {
    // Subtle micro-stipple in [222..255] so roughness remains faithful
    const n = rand();
    const rn = Math.floor(224 + n * 31);
    const bn = Math.floor(114 + n * 28);
    rData.data[i] = rn;
    rData.data[i + 1] = rn;
    rData.data[i + 2] = rn;
    rData.data[i + 3] = 255;

    bData.data[i] = bn;
    bData.data[i + 1] = bn;
    bData.data[i + 2] = bn;
    bData.data[i + 3] = 255;
  }
  rCtx.putImageData(rData, 0, 0);
  bCtx.putImageData(bData, 0, 0);

  return {
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 4.5, 4.5),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, 4.5, 4.5),
  };
}

function buildWoodGrain(): TextureBundle {
  const size = 512;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  // Neutral warm timber base so multiplying with oak/walnut/ash/wenge looks natural
  aCtx.fillStyle = '#f3eee8';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dedede';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#828282';
  bCtx.fillRect(0, 0, size, size);

  const rand = createPrng(9187);

  // Broad plank & cathedral tone variations
  for (let band = 0; band < 18; band++) {
    const y0 = (band / 18) * size;
    const h = size / 18;
    const v = Math.floor(224 + rand() * 24);
    aCtx.fillStyle = `rgba(${v},${Math.floor(v * 0.96)},${Math.floor(v * 0.91)},0.25)`;
    aCtx.fillRect(0, y0, size, h);
  }

  // Organic wood fibers & subtle pores
  for (let i = 0; i < 480; i++) {
    const y = (i / 480) * size;
    const tone = Math.floor(172 + Math.sin(i * 0.11) * 28 + rand() * 34);
    const rTone = Math.floor(205 + rand() * 45);
    const bTone = Math.floor(105 + rand() * 38);

    const amp = 2.5 + rand() * 7;
    const freq = (Math.PI * 2 * (1 + Math.floor(rand() * 2))) / size;
    const phase = rand() * Math.PI * 2;

    aCtx.strokeStyle = `rgba(${tone},${Math.floor(tone * 0.92)},${Math.floor(tone * 0.85)},0.28)`;
    aCtx.lineWidth = 0.7 + rand() * 1.8;
    aCtx.beginPath();
    aCtx.moveTo(0, y + Math.sin(phase) * amp);
    for (let x = 16; x <= size; x += 16) {
      aCtx.lineTo(x, y + Math.sin(x * freq + phase) * amp);
    }
    aCtx.stroke();

    rCtx.strokeStyle = `rgba(${rTone},${rTone},${rTone},0.32)`;
    rCtx.lineWidth = 0.8 + rand() * 1.4;
    rCtx.beginPath();
    rCtx.moveTo(0, y + Math.sin(phase) * amp);
    for (let x = 16; x <= size; x += 16) {
      rCtx.lineTo(x, y + Math.sin(x * freq + phase) * amp);
    }
    rCtx.stroke();

    bCtx.strokeStyle = `rgba(${bTone},${bTone},${bTone},0.22)`;
    bCtx.lineWidth = 0.8 + rand() * 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y + Math.sin(phase) * amp);
    for (let x = 16; x <= size; x += 16) {
      bCtx.lineTo(x, y + Math.sin(x * freq + phase) * amp);
    }
    bCtx.stroke();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, 1.1, 1.1),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1.1, 1.1),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, 1.1, 1.1),
  };
}

function buildMarbleVein(baseHex?: string): TextureBundle {
  const size = 512;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);
  const isDark = getRelativeLuminance(baseHex) < 0.36;

  if (isDark) {
    const rgb = hexToRgb(baseHex ?? '#202224');
    aCtx.fillStyle = `rgb(${rgb.r},${rgb.g},${rgb.b})`;
    aCtx.fillRect(0, 0, size, size);
  } else {
    aCtx.fillStyle = '#faf9f7';
    aCtx.fillRect(0, 0, size, size);
  }

  rCtx.fillStyle = '#ececec';
  rCtx.fillRect(0, 0, size, size);

  const rand = createPrng(7717);

  // Subtle mineral clouds
  for (let i = 0; i < 60; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const radius = 40 + rand() * 120;
    const grad = aCtx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    if (isDark) {
      const rgb = hexToRgb(baseHex ?? '#202224');
      const delta = rand() > 0.5 ? 16 : -6;
      const cr = THREE.MathUtils.clamp(rgb.r + delta, 0, 255);
      const cg = THREE.MathUtils.clamp(rgb.g + delta, 0, 255);
      const cb = THREE.MathUtils.clamp(rgb.b + delta, 0, 255);
      grad.addColorStop(0, `rgba(${cr},${cg},${cb},0.22)`);
      grad.addColorStop(1, `rgba(${rgb.r},${rgb.g},${rgb.b},0)`);
    } else {
      const shade = rand() > 0.5 ? 252 : 212;
      grad.addColorStop(0, `rgba(${shade},${shade},${shade + 2 > 255 ? 255 : shade},0.18)`);
      grad.addColorStop(1, 'rgba(245,245,244,0)');
    }
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);
  }

  // Natural primary & secondary calcite veins
  for (let v = 0; v < 22; v++) {
    let x = rand() * size;
    let y = rand() * size;
    const isPrimary = v % 3 === 0;

    if (isDark) {
      aCtx.strokeStyle = isPrimary
        ? 'rgba(235,230,222,0.72)'
        : v % 4 === 1
          ? 'rgba(182,165,138,0.42)'
          : 'rgba(130,136,142,0.32)';
    } else {
      aCtx.strokeStyle = isPrimary
        ? 'rgba(155,158,162,0.42)'
        : 'rgba(188,190,192,0.3)';
    }

    aCtx.lineWidth = isPrimary ? 1.1 + rand() * 1.4 : 0.45 + rand() * 0.85;
    aCtx.beginPath();
    aCtx.moveTo(x, y);

    rCtx.strokeStyle = 'rgba(255,255,255,0.45)';
    rCtx.lineWidth = aCtx.lineWidth + 0.4;
    rCtx.beginPath();
    rCtx.moveTo(x, y);

    const angleBase = rand() * Math.PI * 2;
    for (let s = 0; s < 28; s++) {
      const angle = angleBase + (rand() - 0.5) * 1.05;
      x += Math.cos(angle) * 22;
      y += Math.sin(angle) * 22;
      aCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    aCtx.stroke();
    rCtx.stroke();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, 0.9, 0.9),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 0.9, 0.9),
    bakeBaseColor: isDark,
  };
}

function buildGraniteSpeckle(baseHex?: string): TextureBundle {
  const size = 512;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);
  const isDark = getRelativeLuminance(baseHex) < 0.36;

  const baseRgb = isDark ? hexToRgb(baseHex ?? '#26282B') : { r: 245, g: 245, b: 245 };
  aCtx.fillStyle = `rgb(${baseRgb.r},${baseRgb.g},${baseRgb.b})`;
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#e5e5e5';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = createPrng(5521);

  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.7;
    const type = rand();

    if (isDark) {
      if (type > 0.88) {
        // Subtle light quartz fleck
        const l = Math.floor(85 + rand() * 55);
        aCtx.fillStyle = `rgba(${l},${l},${l + 4},0.48)`;
      } else if (type > 0.45) {
        // Feldspar mid-tone fleck
        const cr = THREE.MathUtils.clamp(baseRgb.r + 22, 0, 255);
        const cg = THREE.MathUtils.clamp(baseRgb.g + 23, 0, 255);
        const cb = THREE.MathUtils.clamp(baseRgb.b + 25, 0, 255);
        aCtx.fillStyle = `rgba(${cr},${cg},${cb},0.55)`;
      } else {
        // Deep mica crystal
        const cr = Math.max(8, baseRgb.r - 12);
        const cg = Math.max(8, baseRgb.g - 12);
        const cb = Math.max(10, baseRgb.b - 12);
        aCtx.fillStyle = `rgba(${cr},${cg},${cb},0.6)`;
      }
    } else {
      const shade = type > 0.6 ? 255 : Math.floor(185 + rand() * 45);
      aCtx.fillStyle = `rgba(${shade},${shade},${shade},0.42)`;
    }

    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    if (i % 2 === 0) {
      const rv = Math.floor(210 + rand() * 45);
      const bv = Math.floor(108 + rand() * 40);
      rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.45)`;
      rCtx.fillRect(x, y, r * 1.4, r * 1.4);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      bCtx.fillRect(x, y, r * 1.4, r * 1.4);
    }
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, 1.8, 1.8),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1.8, 1.8),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, 1.8, 1.8),
    bakeBaseColor: isDark,
  };
}

function buildTravertinePores(): TextureBundle {
  const size = 512;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#f4f0ea';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#8a8a8a';
  bCtx.fillRect(0, 0, size, size);

  const rand = createPrng(6421);

  // Soft sedimentary limestone bands
  for (let b = 0; b < 32; b++) {
    const y = (b / 32) * size;
    const h = 8 + rand() * 24;
    const v = Math.floor(225 + rand() * 25);
    aCtx.fillStyle = `rgba(${v},${Math.floor(v * 0.97)},${Math.floor(v * 0.93)},0.28)`;
    aCtx.fillRect(0, y, size, h);
  }

  // Characteristic elongated travertine mineral pores
  for (let p = 0; p < 900; p++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 3 + rand() * 18;
    const h = 1 + rand() * 2.4;
    const dark = Math.floor(170 + rand() * 35);

    aCtx.fillStyle = `rgba(${dark},${Math.floor(dark * 0.95)},${Math.floor(dark * 0.89)},0.35)`;
    aCtx.fillRect(x, y, w, h);

    rCtx.fillStyle = 'rgba(255,255,255,0.65)';
    rCtx.fillRect(x, y, w, h);

    bCtx.fillStyle = 'rgba(72,72,72,0.55)';
    bCtx.fillRect(x, y, w, h);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, 1.3, 1.3),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1.3, 1.3),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, 1.3, 1.3),
  };
}

function buildConcreteMineral(): TextureBundle {
  const size = 512;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#eceeed';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = createPrng(3191);

  // Subtle trowel clouding
  for (let i = 0; i < 85; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const radius = 35 + rand() * 100;
    const grad = aCtx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    const tone = rand() > 0.5 ? 250 : 212;
    grad.addColorStop(0, `rgba(${tone},${tone},${tone},0.20)`);
    grad.addColorStop(1, 'rgba(235,235,235,0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);
  }

  // Fine mineral aggregate & pinholes
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.4;
    const isHole = rand() > 0.93;
    if (isHole) {
      aCtx.fillStyle = 'rgba(155,158,156,0.45)';
      bCtx.fillStyle = 'rgba(65,65,65,0.55)';
      rCtx.fillStyle = 'rgba(255,255,255,0.5)';
    } else {
      const v = Math.floor(205 + rand() * 48);
      aCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      const bv = Math.floor(110 + rand() * 35);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
      const rv = Math.floor(220 + rand() * 35);
      rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.35)`;
    }
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
    bCtx.fillRect(x, y, r * 1.3, r * 1.3);
    rCtx.fillRect(x, y, r * 1.3, r * 1.3);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, 1.35, 1.35),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1.35, 1.35),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, 1.35, 1.35),
  };
}

export function getTextureBundle(
  pattern: TexturePattern,
  baseColor?: string
): TextureBundle {
  if (pattern === 'none') return {};

  const needsColorVariant =
    (pattern === 'marble-vein' || pattern === 'granite-speckle') &&
    getRelativeLuminance(baseColor) < 0.36;
  const cacheKey = needsColorVariant
    ? `${pattern}:${(baseColor ?? '').toLowerCase()}`
    : pattern;

  const existing = textureCache.get(cacheKey);
  if (existing) return existing;

  let bundle: TextureBundle = {};
  switch (pattern) {
    case 'brushed-metal':
      bundle = buildBrushedMetal();
      break;
    case 'powder-coat':
      bundle = buildPowderCoat();
      break;
    case 'wood-grain':
      bundle = buildWoodGrain();
      break;
    case 'marble-vein':
      bundle = buildMarbleVein(baseColor);
      break;
    case 'granite-speckle':
      bundle = buildGraniteSpeckle(baseColor);
      break;
    case 'travertine-pores':
      bundle = buildTravertinePores();
      break;
    case 'concrete-mineral':
      bundle = buildConcreteMineral();
      break;
  }

  if (textureCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = textureCache.keys().next().value;
    if (firstKey) textureCache.delete(firstKey);
  }
  textureCache.set(cacheKey, bundle);
  return bundle;
}

export function getRadialGlowTexture(): THREE.CanvasTexture {
  if (radialGlowTexture) return radialGlowTexture;
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  radialGlowTexture = new THREE.CanvasTexture(canvas);
  radialGlowTexture.colorSpace = THREE.SRGBColorSpace;
  radialGlowTexture.needsUpdate = true;
  return radialGlowTexture;
}
