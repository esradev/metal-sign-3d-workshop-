import * as THREE from 'three';
import {
  GeneratedCountertop,
  GeneratedFrontPanel,
  GeneratedSidePanel,
  resolveStructureStyle,
} from '@/src/lib/geometry/polygonGenerator';
import { BrandingQuickAlign, BrandingSurfaceId } from '@/src/types/branding';
import { FurnitureConfig } from '@/src/types/furniture';

export interface BrandingSurfaceDescriptor {
  id: BrandingSurfaceId;
  kind: 'front-panel' | 'side-left' | 'side-right' | 'countertop' | 'core';
  panelIndex?: number;
  baseCenter: THREE.Vector3;
  center: THREE.Vector3;
  explodedOffset: THREE.Vector3;
  normal: THREE.Vector3;
  tangentU: THREE.Vector3;
  tangentV: THREE.Vector3;
  quaternion: THREE.Quaternion;
  spanWidthM: number;
  spanHeightM: number;
  safeWidthM: number;
  safeHeightM: number;
  panelColorHex: string;
}

function buildSurfaceBasis(normal: THREE.Vector3): {
  tangentU: THREE.Vector3;
  tangentV: THREE.Vector3;
  quaternion: THREE.Quaternion;
} {
  const n = normal.clone().normalize();
  if (n.lengthSq() < 1e-6) {
    n.set(0, 0, 1);
  }

  let tangentU: THREE.Vector3;
  if (Math.abs(n.y) > 0.9) {
    tangentU = new THREE.Vector3(1, 0, 0);
  } else {
    const worldUp = new THREE.Vector3(0, 1, 0);
    tangentU = new THREE.Vector3().crossVectors(worldUp, n).normalize();
  }

  const tangentV = new THREE.Vector3().crossVectors(n, tangentU).normalize();
  const basisMatrix = new THREE.Matrix4().makeBasis(tangentU, tangentV, n);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(basisMatrix);

  return { tangentU, tangentV, quaternion };
}

function measureProjectedSpan(
  vertices: THREE.Vector3[],
  origin: THREE.Vector3,
  tangentU: THREE.Vector3,
  tangentV: THREE.Vector3
): { spanU: number; spanV: number } {
  if (vertices.length === 0) return { spanU: 0.4, spanV: 0.4 };
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  const delta = new THREE.Vector3();

  for (const v of vertices) {
    delta.subVectors(v, origin);
    const u = delta.dot(tangentU);
    const vv = delta.dot(tangentV);
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (vv < minV) minV = vv;
    if (vv > maxV) maxV = vv;
  }

  return {
    spanU: Math.max(0.12, maxU - minU),
    spanV: Math.max(0.12, maxV - minV),
  };
}

export function getSurfaceMeshName(surfaceId: BrandingSurfaceId): string {
  return `branding-surface-${surfaceId}`;
}

export function buildBrandingSurfaces(
  config: FurnitureConfig,
  frontPanels: GeneratedFrontPanel[],
  countertop: GeneratedCountertop,
  sidePanels: GeneratedSidePanel[],
  explodedView = 0
): Map<BrandingSurfaceId, BrandingSurfaceDescriptor> {
  const map = new Map<BrandingSurfaceId, BrandingSurfaceDescriptor>();
  const structureStyle = resolveStructureStyle(config);

  // 1. Front polygonal panels
  for (const panel of frontPanels) {
    const id: BrandingSurfaceId = `front-panel-${panel.index}`;
    const normal = panel.faceNormal.clone().normalize();
    const { tangentU, tangentV, quaternion } = buildSurfaceBasis(normal);
    const baseCenter = panel.faceCenter.clone();
    const { spanU, spanV } = measureProjectedSpan(
      panel.faceVertices,
      baseCenter,
      tangentU,
      tangentV
    );

    const dist = explodedView > 0.001 ? explodedView * 0.34 : 0;
    const explodedOffset = new THREE.Vector3(
      panel.normal.x * dist * 0.35,
      panel.normal.y * dist * 0.2,
      Math.max(0.18, panel.normal.z) * dist
    );

    map.set(id, {
      id,
      kind: 'front-panel',
      panelIndex: panel.index,
      baseCenter,
      center: baseCenter.clone().add(explodedOffset),
      explodedOffset,
      normal,
      tangentU,
      tangentV,
      quaternion,
      spanWidthM: spanU,
      spanHeightM: spanV,
      safeWidthM: spanU * 0.58,
      safeHeightM: spanV * 0.5,
      panelColorHex: panel.material.color,
    });
  }

  // 2. Side panels (counters & blade desk legs)
  for (const side of sidePanels) {
    if (!side.supportsBranding || side.faceVertices.length < 3) continue;
    const id: BrandingSurfaceId = side.side === 'left' ? 'side-left' : 'side-right';
    const normal = side.faceNormal.clone().normalize();
    const { tangentU, tangentV, quaternion } = buildSurfaceBasis(normal);
    const baseCenter = side.faceCenter.clone();
    const { spanU, spanV } = measureProjectedSpan(
      side.faceVertices,
      baseCenter,
      tangentU,
      tangentV
    );

    const xOffset = explodedView * 0.28 * (side.side === 'left' ? -1 : 1);
    const explodedOffset = new THREE.Vector3(xOffset, 0, 0);

    map.set(id, {
      id,
      kind: side.side === 'left' ? 'side-left' : 'side-right',
      baseCenter,
      center: baseCenter.clone().add(explodedOffset),
      explodedOffset,
      normal,
      tangentU,
      tangentV,
      quaternion,
      spanWidthM: spanU,
      spanHeightM: spanV,
      safeWidthM: spanU * 0.72,
      safeHeightM: spanV * 0.72,
      panelColorHex: config.materials.sidePanels.color,
    });
  }

  // 3. Countertop top face
  {
    const id: BrandingSurfaceId = 'countertop';
    const normal = new THREE.Vector3(0, 1, 0);
    const { tangentU, tangentV, quaternion } = buildSurfaceBasis(normal);
    const centerZ = countertop.frontZ - countertop.depthM / 2;
    const baseCenter = new THREE.Vector3(0, countertop.topY, centerZ);
    const explodedOffset = new THREE.Vector3(0, explodedView * 0.28, 0);

    map.set(id, {
      id,
      kind: 'countertop',
      baseCenter,
      center: baseCenter.clone().add(explodedOffset),
      explodedOffset,
      normal,
      tangentU,
      tangentV,
      quaternion,
      spanWidthM: countertop.widthM,
      spanHeightM: countertop.depthM,
      safeWidthM: countertop.widthM * 0.86,
      safeHeightM: countertop.depthM * 0.76,
      panelColorHex: config.materials.countertop.color,
    });
  }

  // 4. Core / Front Structural Backing Plate (counters & open-legroom desks)
  if (structureStyle === 'counter' || structureStyle === 'desk-open') {
    const W = config.dimensions.width / 100;
    const H = config.dimensions.height / 100;
    const D = config.dimensions.depth / 100;
    const baseH = config.dimensions.baseHeight / 100;
    const topT = config.dimensions.countertopThickness / 100;
    const overhang = config.dimensions.countertopOverhang / 100;
    const facadeTop = H - topT;

    const normal = new THREE.Vector3(0, 0, 1);
    const { tangentU, tangentV, quaternion } = buildSurfaceBasis(normal);

    let baseCenter: THREE.Vector3;
    let spanW: number;
    let spanH: number;
    let explodedOffset = new THREE.Vector3(0, 0, 0);

    if (structureStyle === 'desk-open') {
      const apronH = Math.min(0.22, Math.max(0.12, (facadeTop - baseH) * 0.28));
      const apronCenterY = facadeTop - apronH / 2;
      baseCenter = new THREE.Vector3(0, apronCenterY, D * 0.24 + 0.016);
      spanW = W * 0.9;
      spanH = apronH;
    } else {
      const coreFrontZ = D / 2 - Math.min(overhang * 0.55, D * 0.16) - 0.025;
      const trimOffset = config.finishing.seamShadowTrim ? 0.024 : 0.018;
      spanW = W - 0.04;
      spanH = Math.max(0.15, facadeTop - baseH - 0.01);
      baseCenter = new THREE.Vector3(
        0,
        baseH + (facadeTop - baseH) / 2,
        coreFrontZ + trimOffset
      );
      explodedOffset = new THREE.Vector3(0, 0, -explodedView * 0.16);
    }

    map.set('core', {
      id: 'core',
      kind: 'core',
      baseCenter,
      center: baseCenter.clone().add(explodedOffset),
      explodedOffset,
      normal,
      tangentU,
      tangentV,
      quaternion,
      spanWidthM: spanW,
      spanHeightM: spanH,
      safeWidthM: spanW * 0.85,
      safeHeightM: spanH * 0.78,
      panelColorHex: config.materials.core.color,
    });
  }

  return map;
}

export function getDefaultSurfaceId(
  surfaces: Map<BrandingSurfaceId, BrandingSurfaceDescriptor>,
  frontPanels?: GeneratedFrontPanel[]
): BrandingSurfaceId {
  // Prefer the centermost largest front panel
  if (frontPanels && frontPanels.length > 0) {
    let bestPanel = frontPanels[0];
    let bestScore = -Infinity;
    for (const p of frontPanels) {
      const id: BrandingSurfaceId = `front-panel-${p.index}`;
      if (!surfaces.has(id)) continue;
      const centerBonus = 1 - Math.min(1, Math.abs(p.faceCenter.x) / 1.5);
      const score = p.areaM2 * 2 + centerBonus * 0.6 + Math.max(0, p.faceNormal.z);
      if (score > bestScore) {
        bestScore = score;
        bestPanel = p;
      }
    }
    const candidate: BrandingSurfaceId = `front-panel-${bestPanel.index}`;
    if (surfaces.has(candidate)) return candidate;
  }

  if (surfaces.has('front-panel-0')) return 'front-panel-0';
  if (surfaces.has('countertop')) return 'countertop';
  const first = surfaces.keys().next();
  return first.done ? 'countertop' : first.value;
}

export function clampLogoPositionToSurface(
  surface: BrandingSurfaceDescriptor,
  xCm: number,
  yCm: number
): { xCm: number; yCm: number } {
  const halfW = (surface.spanWidthM * 100) * 0.55;
  const halfH = (surface.spanHeightM * 100) * 0.55;
  return {
    xCm: Math.round(Math.max(-halfW, Math.min(halfW, xCm)) * 10) / 10,
    yCm: Math.round(Math.max(-halfH, Math.min(halfH, yCm)) * 10) / 10,
  };
}

export function computeQuickAlignmentPosition(
  surface: BrandingSurfaceDescriptor,
  align: BrandingQuickAlign,
  logoWidthCm: number,
  logoHeightCm: number
): { xCm: number; yCm: number } {
  const safeW = surface.safeWidthM * 100;
  const safeH = surface.safeHeightM * 100;
  const halfInsetX = Math.max(0, (safeW - logoWidthCm) * 0.42);
  const halfInsetY = Math.max(0, (safeH - logoHeightCm) * 0.42);

  let xCm = 0;
  let yCm = 0;

  switch (align) {
    case 'top-center':
      yCm = halfInsetY;
      break;
    case 'bottom-center':
      yCm = -halfInsetY;
      break;
    case 'left':
      xCm = -halfInsetX;
      break;
    case 'right':
      xCm = halfInsetX;
      break;
    case 'center':
    default:
      xCm = 0;
      yCm = 0;
      break;
  }

  return clampLogoPositionToSurface(surface, xCm, yCm);
}
