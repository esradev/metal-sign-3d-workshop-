import * as THREE from 'three';
import { FloorMaterialId, WallMaterialId } from '@/src/types/environment';

export interface ArchTextureBundle {
  map?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  bakeBaseColor?: boolean;
}

const MAX_ARCH_CACHE = 28;
const archCache = new Map<string, ArchTextureBundle>();

function disposeBundle(bundle: ArchTextureBundle): void {
  bundle.map?.dispose();
  bundle.roughnessMap?.dispose();
  bundle.bumpMap?.dispose();
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return [canvas, ctx];
}

function cfgTex(
  canvas: HTMLCanvasElement,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function prng(seedInit: number) {
  let s = seedInit % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 210, g: 210, b: 210 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function luminance(hex: string): number {
  const { r, g, b } = hexRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// ---------------------------------------------------------------------------
// Wall Procedural Textures
// ---------------------------------------------------------------------------
function buildDrywall(): ArchTextureBundle {
  const size = 256;
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);
  const rImg = rCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rand = prng(2101);
  for (let i = 0; i < rImg.data.length; i += 4) {
    const n = rand();
    const rv = Math.floor(225 + n * 28);
    const bv = Math.floor(118 + n * 20);
    rImg.data[i] = rv;
    rImg.data[i + 1] = rv;
    rImg.data[i + 2] = rv;
    rImg.data[i + 3] = 255;
    bImg.data[i] = bv;
    bImg.data[i + 1] = bv;
    bImg.data[i + 2] = bv;
    bImg.data[i + 3] = 255;
  }
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  return {
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildArchConcrete(): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#ebebea';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e5e5e5';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(4423);
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 36 + rand() * 96;
    const g = aCtx.createRadialGradient(x, y, 4, x, y, rad);
    const t = rand() > 0.5 ? 248 : 206;
    g.addColorStop(0, `rgba(${t},${t},${t},0.22)`);
    g.addColorStop(1, 'rgba(232,232,232,0)');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, size, size);
  }

  // Formwork panel seams
  aCtx.strokeStyle = 'rgba(130,132,134,0.34)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = 'rgba(55,55,55,0.6)';
  bCtx.lineWidth = 2;
  [256].forEach((pos) => {
    aCtx.beginPath();
    aCtx.moveTo(0, pos);
    aCtx.lineTo(size, pos);
    aCtx.moveTo(pos, 0);
    aCtx.lineTo(pos, size);
    aCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, pos);
    bCtx.lineTo(size, pos);
    bCtx.moveTo(pos, 0);
    bCtx.lineTo(pos, size);
    bCtx.stroke();
  });

  // Tie holes
  const tiePts = [
    [64, 64],
    [192, 64],
    [64, 192],
    [192, 192],
    [320, 320],
    [448, 320],
    [320, 448],
    [448, 448],
  ];
  for (const [tx, ty] of tiePts) {
    aCtx.fillStyle = 'rgba(110,112,114,0.45)';
    aCtx.beginPath();
    aCtx.arc(tx, ty, 3.5, 0, Math.PI * 2);
    aCtx.fill();
    bCtx.fillStyle = 'rgba(40,40,40,0.8)';
    bCtx.beginPath();
    bCtx.arc(tx, ty, 4, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildExposedBrick(): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  // Mortar bed
  aCtx.fillStyle = '#c8c3ba';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(8821);
  const rows = 10;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;
  const mortar = 5;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW / 2;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset + mortar / 2;
      const y = r * rowH + mortar / 2;
      const w = colW - mortar;
      const h = rowH - mortar;

      const shade = 212 + Math.floor(rand() * 38);
      const warmShift = Math.floor(rand() * 14);
      aCtx.fillStyle = `rgb(${Math.min(255, shade + warmShift)},${Math.max(150, shade - 18)},${Math.max(135, shade - 30)})`;
      aCtx.fillRect(x, y, w, h);

      const rv = Math.floor(205 + rand() * 36);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, w, h);

      const bv = Math.floor(155 + rand() * 48);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, w, h);
    }
  }

  // Subtle weathered grit over bricks
  for (let i = 0; i < 1600; i++) {
    const gx = rand() * size;
    const gy = rand() * size;
    const gShade = rand() > 0.5 ? 255 : 90;
    aCtx.fillStyle = `rgba(${gShade},${gShade},${gShade},0.08)`;
    aCtx.fillRect(gx, gy, 2, 2);
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildDecorativePanels(): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#f5f4f2';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d8d8d8';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#969696';
  bCtx.fillRect(0, 0, size, size);

  // Subtle architectural grid joints + shadow reveals
  const steps = 4;
  const cell = size / steps;
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps; j++) {
      const shade = 242 + ((i + j) % 2) * 6;
      aCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      aCtx.fillRect(i * cell + 3, j * cell + 3, cell - 6, cell - 6);
    }
  }
  aCtx.strokeStyle = 'rgba(95,98,104,0.38)';
  aCtx.lineWidth = 3;
  bCtx.strokeStyle = 'rgba(35,35,35,0.85)';
  bCtx.lineWidth = 4;
  for (let i = 0; i <= steps; i++) {
    const p = i * cell;
    aCtx.beginPath();
    aCtx.moveTo(p, 0);
    aCtx.lineTo(p, size);
    aCtx.moveTo(0, p);
    aCtx.lineTo(size, p);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildWoodSlats(): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  // Dark acoustic felt backing
  aCtx.fillStyle = '#323234';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#363636';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(3319);
  const slats = 16;
  const pitch = size / slats;
  const slatW = pitch * 0.68;

  for (let i = 0; i < slats; i++) {
    const x = i * pitch + (pitch - slatW) * 0.5;
    const tone = 228 + Math.floor(rand() * 24);
    const grad = aCtx.createLinearGradient(x, 0, x + slatW, 0);
    grad.addColorStop(0, `rgb(${tone - 18},${tone - 22},${tone - 26})`);
    grad.addColorStop(0.5, `rgb(${tone},${tone - 4},${tone - 9})`);
    grad.addColorStop(1, `rgb(${tone - 20},${tone - 24},${tone - 28})`);
    aCtx.fillStyle = grad;
    aCtx.fillRect(x, 0, slatW, size);

    // Fine vertical timber grain
    for (let g = 0; g < 6; g++) {
      const gx = x + rand() * slatW;
      aCtx.strokeStyle = 'rgba(130,105,82,0.16)';
      aCtx.lineWidth = 1;
      aCtx.beginPath();
      aCtx.moveTo(gx, 0);
      aCtx.lineTo(gx, size);
      aCtx.stroke();
    }

    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(x, 0, slatW, size);
    bCtx.fillStyle = '#d8d8d8';
    bCtx.fillRect(x, 0, slatW, size);
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildWallpaper(): ArchTextureBundle {
  const size = 256;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#f6f5f2';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 8) {
    aCtx.fillStyle = x % 16 === 0 ? 'rgba(205,200,192,0.22)' : 'rgba(255,255,255,0.15)';
    aCtx.fillRect(x, 0, 2, size);
    bCtx.fillStyle = x % 16 === 0 ? 'rgba(105,105,105,0.4)' : 'rgba(145,145,145,0.35)';
    bCtx.fillRect(x, 0, 2, size);
  }
  for (let y = 0; y < size; y += 6) {
    aCtx.fillStyle = 'rgba(195,190,182,0.1)';
    aCtx.fillRect(0, y, size, 1);
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildMarbleSlab(baseColor: string): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const isDark = luminance(baseColor) < 0.36;

  if (isDark) {
    const rgb = hexRgb(baseColor);
    aCtx.fillStyle = `rgb(${rgb.r},${rgb.g},${rgb.b})`;
  } else {
    aCtx.fillStyle = '#f8f6f2';
  }
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e2e2e2';
  rCtx.fillRect(0, 0, size, size);

  const rand = prng(7907);
  for (let v = 0; v < 20; v++) {
    let x = rand() * size;
    let y = rand() * size;
    aCtx.strokeStyle = isDark
      ? v % 3 === 0
        ? 'rgba(232,226,214,0.68)'
        : 'rgba(176,154,122,0.42)'
      : v % 3 === 0
      ? 'rgba(148,150,154,0.42)'
      : 'rgba(190,186,178,0.28)';
    aCtx.lineWidth = v % 3 === 0 ? 1.4 : 0.7;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    const dir = rand() * Math.PI * 2;
    for (let s = 0; s < 24; s++) {
      const ang = dir + (rand() - 0.5) * 1.1;
      x += Math.cos(ang) * 24;
      y += Math.sin(ang) * 24;
      aCtx.lineTo(x, y);
    }
    aCtx.stroke();
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bakeBaseColor: isDark,
  };
}

// ---------------------------------------------------------------------------
// Floor Procedural Textures
// ---------------------------------------------------------------------------
function buildWoodPlanks(oakStyle: boolean): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  aCtx.fillStyle = oakStyle ? '#efe5d7' : '#f4ece1';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#8e8e8e';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(oakStyle ? 6113 : 5119);
  const rows = oakStyle ? 6 : 8;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const tone = 216 + Math.floor(rand() * 34);
    aCtx.fillStyle = `rgb(${tone},${Math.floor(tone * 0.96)},${Math.floor(tone * 0.91)})`;
    aCtx.fillRect(0, y + 1, size, rowH - 2);

    // Grain strokes along plank
    for (let g = 0; g < 22; g++) {
      const gy = y + 2 + rand() * (rowH - 4);
      aCtx.strokeStyle = 'rgba(128,100,72,0.18)';
      aCtx.lineWidth = 0.8 + rand() * 1.3;
      aCtx.beginPath();
      aCtx.moveTo(0, gy);
      aCtx.lineTo(size, gy + (rand() - 0.5) * 3);
      aCtx.stroke();
    }

    // Plank horizontal bevel groove
    aCtx.fillStyle = 'rgba(95,78,60,0.42)';
    aCtx.fillRect(0, y, size, 2);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y, size, 2);

    // Staggered vertical plank joint
    const jointX = ((r * 173 + 90) % size);
    aCtx.fillRect(jointX, y, 2, rowH);
    bCtx.fillRect(jointX, y, 2, rowH);
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildTiledFloor(subdivisions: number): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#f2f1ee';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#cfcfcf';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#929292';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(4729 + subdivisions);
  const cell = size / subdivisions;

  for (let i = 0; i < subdivisions; i++) {
    for (let j = 0; j < subdivisions; j++) {
      const v = 236 + Math.floor(rand() * 16);
      aCtx.fillStyle = `rgb(${v},${v},${v - 2})`;
      aCtx.fillRect(i * cell + 2, j * cell + 2, cell - 4, cell - 4);
    }
  }

  // Soft mineral flecks
  for (let k = 0; k < 500; k++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = 'rgba(180,178,174,0.18)';
    aCtx.fillRect(x, y, 2, 2);
  }

  // Grout grid lines
  aCtx.strokeStyle = 'rgba(130,128,124,0.52)';
  aCtx.lineWidth = subdivisions >= 4 ? 3 : 2;
  rCtx.strokeStyle = '#fafafa';
  rCtx.lineWidth = subdivisions >= 4 ? 4 : 3;
  bCtx.strokeStyle = '#323232';
  bCtx.lineWidth = subdivisions >= 4 ? 4 : 3;

  for (let k = 0; k <= subdivisions; k++) {
    const p = k * cell;
    [aCtx, rCtx, bCtx].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    });
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildCarpetWeave(): ArchTextureBundle {
  const size = 256;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  aCtx.fillStyle = '#eaeaea';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(9531);
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const v = 212 + Math.floor(rand() * 42);
      const bv = 92 + Math.floor(rand() * 68);
      aCtx.fillStyle = `rgb(${v},${v},${v})`;
      aCtx.fillRect(x, y, 2, 2);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
  };
}

function buildDarkStoneFloor(baseColor: string): ArchTextureBundle {
  const size = 512;
  const [aC, aCtx] = makeCanvas(size);
  const [rC, rCtx] = makeCanvas(size);
  const [bC, bCtx] = makeCanvas(size);

  const rgb = hexRgb(baseColor);
  aCtx.fillStyle = `rgb(${rgb.r},${rgb.g},${rgb.b})`;
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = prng(7411);
  for (let i = 0; i < 45; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 30 + rand() * 85;
    const delta = rand() > 0.5 ? 18 : -10;
    const cr = Math.max(0, Math.min(255, rgb.r + delta));
    const cg = Math.max(0, Math.min(255, rgb.g + delta));
    const cb = Math.max(0, Math.min(255, rgb.b + delta));
    const g = aCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},0.28)`);
    g.addColorStop(1, `rgba(${rgb.r},${rgb.g},${rgb.b},0)`);
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, size, size);
  }

  // Large slate slab joints
  aCtx.strokeStyle = 'rgba(12,14,16,0.55)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = '#2d2d2d';
  bCtx.lineWidth = 3;
  [256].forEach((p) => {
    aCtx.beginPath();
    aCtx.moveTo(p, 0);
    aCtx.lineTo(p, size);
    aCtx.moveTo(0, p);
    aCtx.lineTo(size, p);
    aCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();
  });

  return {
    map: cfgTex(aC, true),
    roughnessMap: cfgTex(rC, false),
    bumpMap: cfgTex(bC, false),
    bakeBaseColor: true,
  };
}

function getCached(
  key: string,
  factory: () => ArchTextureBundle
): ArchTextureBundle {
  const existing = archCache.get(key);
  if (existing) return existing;
  if (archCache.size >= MAX_ARCH_CACHE) {
    const firstKey = archCache.keys().next().value;
    if (firstKey) {
      const old = archCache.get(firstKey);
      if (old) disposeBundle(old);
      archCache.delete(firstKey);
    }
  }
  const built = factory();
  archCache.set(key, built);
  return built;
}

export function getWallTextureBundle(
  material: WallMaterialId,
  color: string
): ArchTextureBundle {
  switch (material) {
    case 'painted-drywall':
      return getCached('wall:drywall', buildDrywall);
    case 'architectural-concrete':
      return getCached('wall:concrete', buildArchConcrete);
    case 'exposed-brick':
      return getCached('wall:brick', buildExposedBrick);
    case 'decorative-panels':
      return getCached('wall:panels', buildDecorativePanels);
    case 'wood-slats':
      return getCached('wall:slats', buildWoodSlats);
    case 'textured-wallpaper':
      return getCached('wall:wallpaper', buildWallpaper);
    case 'marble-stone': {
      const dark = luminance(color) < 0.36;
      const key = dark ? `wall:marble:${color.toLowerCase()}` : 'wall:marble-light';
      return getCached(key, () => buildMarbleSlab(color));
    }
    case 'glass-partition-wall':
    default:
      return {};
  }
}

export function getFloorTextureBundle(
  material: FloorMaterialId,
  color: string
): ArchTextureBundle {
  switch (material) {
    case 'polished-concrete':
      return getCached('floor:concrete', buildArchConcrete);
    case 'natural-wood':
      return getCached('floor:wood-natural', () => buildWoodPlanks(false));
    case 'oak-flooring':
      return getCached('floor:wood-oak', () => buildWoodPlanks(true));
    case 'marble-floor': {
      const dark = luminance(color) < 0.36;
      const key = dark ? `floor:marble:${color.toLowerCase()}` : 'floor:marble-light';
      return getCached(key, () => buildMarbleSlab(color));
    }
    case 'ceramic-tiles':
      return getCached('floor:ceramic', () => buildTiledFloor(4));
    case 'porcelain-tiles':
      return getCached('floor:porcelain', () => buildTiledFloor(2));
    case 'woven-carpet':
      return getCached('floor:carpet', buildCarpetWeave);
    case 'dark-stone':
      return getCached(`floor:darkstone:${color.toLowerCase()}`, () =>
        buildDarkStoneFloor(color)
      );
    default:
      return {};
  }
}
