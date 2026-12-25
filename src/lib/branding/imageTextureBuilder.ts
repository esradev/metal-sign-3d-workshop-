import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { applyWorldBoxUVsAndTangents } from '@/src/lib/geometry/geometryUtils';

const imageElementCache = new Map<string, Promise<HTMLImageElement>>();

export function loadHtmlImage(dataUrl: string): Promise<HTMLImageElement> {
  const existing = imageElementCache.get(dataUrl);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode logo image.'));
    img.src = dataUrl;
  });

  imageElementCache.set(dataUrl, promise);
  return promise;
}

export async function createLogoColorTexture(
  dataUrl: string
): Promise<THREE.CanvasTexture> {
  const img = await loadHtmlImage(dataUrl);
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 512, img.naturalHeight || 512));
  const w = Math.max(64, Math.round((img.naturalWidth || 512) * scale));
  const h = Math.max(64, Math.round((img.naturalHeight || 512) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export async function createLogoSilhouetteTexture(
  dataUrl: string,
  tintHex: string,
  blurPx = 0
): Promise<THREE.CanvasTexture> {
  const img = await loadHtmlImage(dataUrl);
  const w = Math.min(768, Math.max(128, img.naturalWidth || 512));
  const h = Math.min(768, Math.max(128, img.naturalHeight || 512));

  const pad = blurPx * 2;
  const canvas = document.createElement('canvas');
  canvas.width = w + pad * 2;
  canvas.height = h + pad * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (blurPx > 0) {
    ctx.filter = `blur(${blurPx}px)`;
  }
  ctx.drawImage(img, pad, pad, w, h);
  ctx.filter = 'none';

  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export async function createEngravedBumpTexture(
  dataUrl: string
): Promise<THREE.CanvasTexture> {
  const img = await loadHtmlImage(dataUrl);
  const w = Math.min(768, Math.max(128, img.naturalWidth || 512));
  const h = Math.min(768, Math.max(128, img.naturalHeight || 512));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255;
    const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) * a + 255 * (1 - a);
    const carved = Math.round(lum * 0.45);
    d[i] = carved;
    d[i + 1] = carved;
    d[i + 2] = carved;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a rounded beveled 3D emblem plaque geometry for raster logos in raised/metallic/backlit modes.
 */
export function buildRoundedPlaqueGeometry(
  widthM: number,
  heightM: number,
  depthMm: number,
  bevelMm: number,
  standoffM = 0.0005
): THREE.BufferGeometry {
  const w = Math.max(0.03, widthM);
  const h = Math.max(0.03, heightM);
  const r = Math.min(w, h) * 0.08;
  const hw = w * 0.5;
  const hh = h * 0.5;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const depthM = THREE.MathUtils.clamp(depthMm / 1000, 0.003, 0.04);
  const bevelM = THREE.MathUtils.clamp(bevelMm / 1000, 0.0003, Math.min(depthM * 0.35, 0.003));

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depthM,
    bevelEnabled: bevelM > 0.0002,
    bevelThickness: bevelM,
    bevelSize: bevelM * 0.85,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, standoffM);
  return applyWorldBoxUVsAndTangents(geo);
}

/**
 * Converts sanitized inline SVG paths into real beveled 3D ExtrudeGeometry scaled to targetWidthM × targetHeightM.
 */
export function buildSvgExtrudedGeometry(
  sanitizedSvg: string,
  targetWidthM: number,
  targetHeightM: number,
  depthMm: number,
  bevelMm: number,
  standoffM = 0.0005
): THREE.BufferGeometry | null {
  try {
    const loader = new SVGLoader();
    const parsed = loader.parse(sanitizedSvg);
    const shapes: THREE.Shape[] = [];

    for (const path of parsed.paths) {
      const style = path.userData?.style as
        | { fill?: string; stroke?: string }
        | undefined;
      if (style?.fill === 'none' && (!style?.stroke || style.stroke === 'none')) {
        continue;
      }
      const pathShapes = SVGLoader.createShapes(path);
      for (const s of pathShapes) {
        shapes.push(s);
      }
    }

    if (shapes.length === 0) return null;

    const rawGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: 10,
      bevelEnabled: false,
      curveSegments: 8,
    });
    rawGeo.computeBoundingBox();
    const box = rawGeo.boundingBox;
    if (!box || box.isEmpty()) {
      rawGeo.dispose();
      return null;
    }

    const rawW = Math.max(1e-4, box.max.x - box.min.x);
    const rawH = Math.max(1e-4, box.max.y - box.min.y);
    const cx = (box.min.x + box.max.x) * 0.5;
    const cy = (box.min.y + box.max.y) * 0.5;
    rawGeo.dispose();

    const scaleX = targetWidthM / rawW;
    const scaleY = targetHeightM / rawH;
    const depthM = THREE.MathUtils.clamp(depthMm / 1000, 0.003, 0.04);
    const bevelM = THREE.MathUtils.clamp(
      bevelMm / 1000,
      0,
      Math.min(depthM * 0.35, 0.003)
    );

    // Transform shape points into centered meter space (SVG is Y-down, so negate Y)
    const normalizedShapes = shapes.map((sh) => {
      const pts = sh.getPoints(10).map(
        (p) => new THREE.Vector2((p.x - cx) * scaleX, -(p.y - cy) * scaleY)
      );
      const out = new THREE.Shape(pts);
      for (const hole of sh.holes) {
        const holePts = hole.getPoints(10).map(
          (p) => new THREE.Vector2((p.x - cx) * scaleX, -(p.y - cy) * scaleY)
        );
        out.holes.push(new THREE.Path(holePts));
      }
      return out;
    });

    const extruded = new THREE.ExtrudeGeometry(normalizedShapes, {
      depth: depthM,
      bevelEnabled: bevelM > 0.0002,
      bevelThickness: bevelM,
      bevelSize: bevelM * 0.8,
      bevelSegments: 2,
      curveSegments: 8,
    });
    extruded.translate(0, 0, standoffM);
    return applyWorldBoxUVsAndTangents(extruded);
  } catch {
    return null;
  }
}
