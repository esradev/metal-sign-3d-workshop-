import * as THREE from 'three';
import {
  buildThickPolygonalPlate,
  mergeFlatGeometries,
} from '@/src/lib/geometry/geometryUtils';
import {
  generateCountertop,
  generateFrontPanels,
  generateSidePanels,
  resolveStructureStyle,
} from '@/src/lib/geometry/polygonGenerator';
import { buildBrandingSurfaces } from '@/src/lib/branding/surfaceResolver';
import { FurnitureConfig, MaterialSpec } from '@/src/types/furniture';
import {
  BoundingBox3Mm,
  ComponentRegistrySnapshot,
  CutoutFeature,
  ManufacturingComponentRecord,
  PolygonalEdgeMetric,
  RawSegment3Mm,
  RawTriangle3Mm,
  Vector2Mm,
  Vector3Mm,
} from '@/src/types/technicalDrawing';

const M_TO_MM = 1000;

const registryCache = new Map<string, ComponentRegistrySnapshot>();
const MAX_CACHE_SIZE = 16;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function roundInt(n: number): number {
  return Math.round(n);
}

function formatFinishLabel(mat: MaterialSpec): string {
  const parts: string[] = [];
  if (mat.texture && mat.texture !== 'none') {
    parts.push(mat.texture.replace(/-/g, ' '));
  }
  if (mat.metalness >= 0.7) {
    parts.push(mat.roughness <= 0.28 ? 'polished/brushed' : 'satin metallic');
  } else if (mat.clearcoat >= 0.45) {
    parts.push('clearcoated');
  } else if (mat.roughness >= 0.6) {
    parts.push('matte');
  } else {
    parts.push('satin');
  }
  return parts.join(', ');
}

function extractGeometryDataMm(
  geo: THREE.BufferGeometry,
  translateM: [number, number, number] = [0, 0, 0],
  edgeThresholdDeg = 14
): {
  boundsMm: BoundingBox3Mm;
  trianglesMm: RawTriangle3Mm[];
  featureEdgesMm: RawSegment3Mm[];
} {
  const work = geo.index ? geo.toNonIndexed() : geo.clone();
  if (translateM[0] !== 0 || translateM[1] !== 0 || translateM[2] !== 0) {
    work.translate(translateM[0], translateM[1], translateM[2]);
  }
  work.computeBoundingBox();

  const bb = work.boundingBox ?? new THREE.Box3();
  const minMm: Vector3Mm = {
    x: round1(bb.min.x * M_TO_MM),
    y: round1(bb.min.y * M_TO_MM),
    z: round1(bb.min.z * M_TO_MM),
  };
  const maxMm: Vector3Mm = {
    x: round1(bb.max.x * M_TO_MM),
    y: round1(bb.max.y * M_TO_MM),
    z: round1(bb.max.z * M_TO_MM),
  };
  const sizeMm: Vector3Mm = {
    x: round1(maxMm.x - minMm.x),
    y: round1(maxMm.y - minMm.y),
    z: round1(maxMm.z - minMm.z),
  };
  const centerMm: Vector3Mm = {
    x: round1((minMm.x + maxMm.x) * 0.5),
    y: round1((minMm.y + maxMm.y) * 0.5),
    z: round1((minMm.z + maxMm.z) * 0.5),
  };

  const pos = work.attributes.position;
  const trianglesMm: RawTriangle3Mm[] = [];
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const norm = new THREE.Vector3();

  for (let i = 0; i + 2 < pos.count; i += 3) {
    va.fromBufferAttribute(pos, i);
    vb.fromBufferAttribute(pos, i + 1);
    vc.fromBufferAttribute(pos, i + 2);
    e1.subVectors(vb, va);
    e2.subVectors(vc, va);
    norm.crossVectors(e1, e2);
    const len = norm.length();
    if (len < 1e-8) continue;
    norm.divideScalar(len);
    trianglesMm.push({
      a: { x: va.x * M_TO_MM, y: va.y * M_TO_MM, z: va.z * M_TO_MM },
      b: { x: vb.x * M_TO_MM, y: vb.y * M_TO_MM, z: vb.z * M_TO_MM },
      c: { x: vc.x * M_TO_MM, y: vc.y * M_TO_MM, z: vc.z * M_TO_MM },
      normal: { x: norm.x, y: norm.y, z: norm.z },
    });
  }

  const edgesGeo = new THREE.EdgesGeometry(work, edgeThresholdDeg);
  const edgePos = edgesGeo.attributes.position;
  const featureEdgesMm: RawSegment3Mm[] = [];
  for (let i = 0; i + 1 < edgePos.count; i += 2) {
    featureEdgesMm.push({
      a: {
        x: edgePos.getX(i) * M_TO_MM,
        y: edgePos.getY(i) * M_TO_MM,
        z: edgePos.getZ(i) * M_TO_MM,
      },
      b: {
        x: edgePos.getX(i + 1) * M_TO_MM,
        y: edgePos.getY(i + 1) * M_TO_MM,
        z: edgePos.getZ(i + 1) * M_TO_MM,
      },
    });
  }

  edgesGeo.dispose();
  work.dispose();

  return {
    boundsMm: { min: minMm, max: maxMm, size: sizeMm, center: centerMm },
    trianglesMm,
    featureEdgesMm,
  };
}

function projectFaceVerticesTo2DMm(
  vertsM: THREE.Vector3[],
  normal: THREE.Vector3
): { outline: Vector2Mm[]; edges: PolygonalEdgeMetric[] } {
  if (vertsM.length < 3) return { outline: [], edges: [] };
  const n = normal.clone().normalize();
  const up =
    Math.abs(n.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const tangentU = new THREE.Vector3().crossVectors(up, n).normalize();
  const tangentV = new THREE.Vector3().crossVectors(n, tangentU).normalize();

  const origin = new THREE.Vector3();
  for (const v of vertsM) origin.add(v);
  origin.divideScalar(vertsM.length);

  const raw2D: Vector2Mm[] = vertsM.map((v) => {
    const d = new THREE.Vector3().subVectors(v, origin);
    return {
      x: round1(d.dot(tangentU) * M_TO_MM),
      y: round1(d.dot(tangentV) * M_TO_MM),
    };
  });

  // Shift so bottom-left is at (0,0) for clean component detail dimensioning
  let minX = Infinity;
  let minY = Infinity;
  for (const p of raw2D) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
  }
  const outline: Vector2Mm[] = raw2D.map((p) => ({
    x: round1(p.x - minX),
    y: round1(p.y - minY),
  }));

  const edges: PolygonalEdgeMetric[] = [];
  const len = outline.length;
  for (let i = 0; i < len; i++) {
    const prev = outline[(i - 1 + len) % len];
    const curr = outline[i];
    const next = outline[(i + 1) % len];
    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    const edgeLen = Math.hypot(dx, dy);

    // Internal angle at vertex `curr`
    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const mag1 = Math.hypot(v1x, v1y);
    const mag2 = Math.hypot(v2x, v2y);
    let angleDeg = 90;
    if (mag1 > 1e-4 && mag2 > 1e-4) {
      const cosA = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (mag1 * mag2)));
      angleDeg = round1((Math.acos(cosA) * 180) / Math.PI);
    }

    edges.push({
      index: i,
      lengthMm: round1(edgeLen),
      internalAngleDeg: angleDeg,
      startMm: curr,
      endMm: next,
    });
  }

  return { outline, edges };
}

function buildBoxOutlineAndEdges(widthMm: number, heightMm: number): {
  outline: Vector2Mm[];
  edges: PolygonalEdgeMetric[];
} {
  const outline: Vector2Mm[] = [
    { x: 0, y: 0 },
    { x: round1(widthMm), y: 0 },
    { x: round1(widthMm), y: round1(heightMm) },
    { x: 0, y: round1(heightMm) },
  ];
  const edges: PolygonalEdgeMetric[] = [
    { index: 0, lengthMm: round1(widthMm), internalAngleDeg: 90, startMm: outline[0], endMm: outline[1] },
    { index: 1, lengthMm: round1(heightMm), internalAngleDeg: 90, startMm: outline[1], endMm: outline[2] },
    { index: 2, lengthMm: round1(widthMm), internalAngleDeg: 90, startMm: outline[2], endMm: outline[3] },
    { index: 3, lengthMm: round1(heightMm), internalAngleDeg: 90, startMm: outline[3], endMm: outline[0] },
  ];
  return { outline, edges };
}

function buildOutlineEdgesFrom2DMm(pts: Vector2Mm[]): {
  outline: Vector2Mm[];
  edges: PolygonalEdgeMetric[];
} {
  if (pts.length < 3) return { outline: pts, edges: [] };
  let minX = Infinity;
  let minY = Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
  }
  const outline = pts.map((p) => ({
    x: round1(p.x - minX),
    y: round1(p.y - minY),
  }));
  const edges: PolygonalEdgeMetric[] = [];
  for (let i = 0; i < outline.length; i++) {
    const prev = outline[(i - 1 + outline.length) % outline.length];
    const curr = outline[i];
    const next = outline[(i + 1) % outline.length];
    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    let ang = 90;
    if (m1 > 1e-4 && m2 > 1e-4) {
      ang = round1(
        (Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)))) * 180) /
          Math.PI
      );
    }
    edges.push({
      index: i,
      lengthMm: round1(Math.hypot(next.x - curr.x, next.y - curr.y)),
      internalAngleDeg: ang,
      startMm: curr,
      endMm: next,
    });
  }
  return { outline, edges };
}

function mergeBounds(boxes: BoundingBox3Mm[]): BoundingBox3Mm {
  if (boxes.length === 0) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      size: { x: 0, y: 0, z: 0 },
      center: { x: 0, y: 0, z: 0 },
    };
  }
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const b of boxes) {
    if (b.min.x < minX) minX = b.min.x;
    if (b.min.y < minY) minY = b.min.y;
    if (b.min.z < minZ) minZ = b.min.z;
    if (b.max.x > maxX) maxX = b.max.x;
    if (b.max.y > maxY) maxY = b.max.y;
    if (b.max.z > maxZ) maxZ = b.max.z;
  }

  return {
    min: { x: round1(minX), y: round1(minY), z: round1(minZ) },
    max: { x: round1(maxX), y: round1(maxY), z: round1(maxZ) },
    size: { x: round1(maxX - minX), y: round1(maxY - minY), z: round1(maxZ - minZ) },
    center: {
      x: round1((minX + maxX) * 0.5),
      y: round1((minY + maxY) * 0.5),
      z: round1((minZ + maxZ) * 0.5),
    },
  };
}

export function getFurnitureConfigSignature(config: FurnitureConfig): string {
  return JSON.stringify({
    presetId: config.presetId,
    category: config.category,
    dimensions: config.dimensions,
    geometry: config.geometry,
    materials: config.materials,
    led: config.led,
    accessories: config.accessories,
    finishing: config.finishing,
    branding: (config.branding ?? []).map((b) => ({
      id: b.id,
      name: b.name,
      type: b.type,
      visible: b.visible,
      surfaceId: b.surfaceId,
      position: b.position,
      rotationDeg: b.rotationDeg,
      scale: b.scale,
      style: b.style,
      extrusionDepthMm: b.extrusionDepthMm,
      fontSizeCm: b.fontSizeCm,
      text: b.text,
      materialId: b.material.id,
      materialName: b.material.name,
    })),
  });
}

/**
 * Extracts the authoritative manufacturing component registry directly from the
 * procedural geometry generators without duplicating mutable state.
 */
export function buildComponentRegistrySnapshot(
  config: FurnitureConfig
): ComponentRegistrySnapshot {
  const sig = getFurnitureConfigSignature(config);
  const cached = registryCache.get(sig);
  if (cached) return cached;

  const frontPanels = generateFrontPanels(config);
  const countertop = generateCountertop(config);
  const sidePanels = generateSidePanels(config);
  const structureStyle = resolveStructureStyle(config);

  const W = config.dimensions.width / 100;
  const H = config.dimensions.height / 100;
  const D = config.dimensions.depth / 100;
  const baseH = config.dimensions.baseHeight / 100;
  const topT = config.dimensions.countertopThickness / 100;
  const overhang = config.dimensions.countertopOverhang / 100;
  const bevelM = config.geometry.cornerBevelMm / 1000;
  const facadeTop = H - topT;

  const coreFrontZ = D / 2 - Math.min(overhang * 0.55, D * 0.16) - 0.025;
  const coreBackZ = -D / 2 + 0.02;
  const coreDepth = Math.max(0.22, coreFrontZ - coreBackZ);
  const coreCenterZ = (coreFrontZ + coreBackZ) / 2;

  const components: ManufacturingComponentRecord[] = [];
  const allCutouts: CutoutFeature[] = [];
  let calloutCounter = 1;

  // 1. Countertop
  {
    const geoData = extractGeometryDataMm(countertop.geometry);
    const top2D = buildOutlineEdgesFrom2DMm(
      countertop.outline2DMm.map((p) => ({ x: p.x, y: p.z }))
    );

    const ctCutouts: CutoutFeature[] = [];
    if (config.accessories.cableGrommet) {
      const gX = roundInt(W * 0.28 * M_TO_MM);
      const gY = roundInt(countertop.topY * M_TO_MM);
      const gZ = roundInt(-D * 0.22 * M_TO_MM);
      const grommetCutout: CutoutFeature = {
        id: 'cutout-cable-grommet',
        name: 'Cable Grommet Bore',
        shape: 'circle',
        centerMm: { x: gX, y: gY, z: gZ },
        diameterMm: 80,
        boreDiameterMm: 52,
        surface: 'countertop',
      };
      ctCutouts.push(grommetCutout);
      allCutouts.push(grommetCutout);
    }

    components.push({
      id: 'countertop',
      partCode: 'CT-01',
      calloutNumber: calloutCounter++,
      name: 'Countertop Slab',
      category: 'COUNTERTOP',
      geometrySource: 'generateCountertop',
      generationParams: {
        profile: config.geometry.countertopProfile,
        overhangMm: roundInt(config.dimensions.countertopOverhang * 10),
        cornerBevelMm: config.geometry.cornerBevelMm,
      },
      positionMm: geoData.boundsMm.center,
      rotationDeg: { x: 0, y: 0, z: 0 },
      widthMm: roundInt(countertop.widthM * M_TO_MM),
      heightMm: roundInt(countertop.thicknessM * M_TO_MM),
      depthMm: roundInt(countertop.depthM * M_TO_MM),
      thicknessMm: roundInt(countertop.thicknessM * M_TO_MM),
      thicknessKnown: true,
      inclinationDeg: 0,
      materialId: config.materials.countertop.id,
      materialName: config.materials.countertop.name,
      finish: formatFinishLabel(config.materials.countertop),
      quantity: 1,
      areaM2: round1(countertop.widthM * countertop.depthM * 10) / 10,
      explodedOffsetMm: { x: 0, y: 280, z: 0 },
      assemblyParentId: 'core',
      assemblyRelationshipNote: 'Mounts onto top perimeter of structural core / support frame',
      assemblyRelationshipKnown: true,
      cutouts: ctCutouts,
      bendInfo: {
        required: false,
        parametersAvailable: false,
        foldCount: 0,
        geometricFoldAngleDeg: null,
        note: 'Flat/chamfered slab profile; edge chamfer from cornerBevelMm',
      },
      trueShapeOutlineMm: top2D.outline,
      trueShapeEdges: top2D.edges,
      manufacturingNotes: `Profile: ${config.geometry.countertopProfile}; front overhang ${roundInt(config.dimensions.countertopOverhang * 10)} mm`,
      boundsMm: geoData.boundsMm,
      trianglesMm: geoData.trianglesMm,
      featureEdgesMm: geoData.featureEdgesMm,
    });
    countertop.geometry.dispose();
  }

  // Optional Glass Top Bezel Frame
  if (config.materials.countertop.transparent) {
    const bezelW = countertop.widthM * 0.96;
    const bezelD = countertop.depthM * 0.94;
    const bar = 0.026;
    const yPos = countertop.topY - countertop.thicknessM - 0.008;
    const bars: THREE.BufferGeometry[] = [];
    const addBar = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const b = new THREE.BoxGeometry(w, h, d).toNonIndexed();
      b.translate(x, y, z);
      bars.push(b);
    };
    addBar(bezelW, 0.016, bar, 0, yPos, bezelD / 2 - bar / 2);
    addBar(bezelW, 0.016, bar, 0, yPos, -bezelD / 2 + bar / 2);
    addBar(bar, 0.016, Math.max(0.05, bezelD - bar * 2), -bezelW / 2 + bar / 2, yPos, 0);
    addBar(bar, 0.016, Math.max(0.05, bezelD - bar * 2), bezelW / 2 - bar / 2, yPos, 0);
    const merged = mergeFlatGeometries(bars);
    const geoData = extractGeometryDataMm(merged);
    merged.dispose();
    const box2D = buildBoxOutlineAndEdges(geoData.boundsMm.size.x, geoData.boundsMm.size.z);

    components.push({
      id: 'countertop-bezel',
      partCode: 'TR-01',
      calloutNumber: calloutCounter++,
      name: 'Glass Perimeter Bezel Frame',
      category: 'SUPPORT_STRUCTURE',
      geometrySource: 'Countertop.glassBezel',
      generationParams: { barWidthMm: 26, barHeightMm: 16 },
      positionMm: geoData.boundsMm.center,
      rotationDeg: { x: 0, y: 0, z: 0 },
      widthMm: roundInt(geoData.boundsMm.size.x),
      heightMm: 16,
      depthMm: roundInt(geoData.boundsMm.size.z),
      thicknessMm: 16,
      thicknessKnown: true,
      inclinationDeg: 0,
      materialId: config.materials.base.id,
      materialName: config.materials.base.name,
      finish: formatFinishLabel(config.materials.base),
      quantity: 1,
      areaM2: null,
      explodedOffsetMm: { x: 0, y: 200, z: 0 },
      assemblyParentId: 'countertop',
      assemblyRelationshipNote: 'Perimeter frame supporting transparent countertop',
      assemblyRelationshipKnown: true,
      cutouts: [],
      bendInfo: {
        required: false,
        parametersAvailable: false,
        foldCount: 0,
        geometricFoldAngleDeg: null,
        note: '4-piece perimeter bar frame; miter/fastener specs not modeled',
      },
      trueShapeOutlineMm: box2D.outline,
      trueShapeEdges: box2D.edges,
      manufacturingNotes: '26×16 mm perimeter bezel for glass countertop',
      boundsMm: geoData.boundsMm,
      trianglesMm: geoData.trianglesMm,
      featureEdgesMm: geoData.featureEdgesMm,
    });
  }

  // 2. Front Polygonal Panels
  for (const panel of frontPanels) {
    const geoData = extractGeometryDataMm(panel.geometry);
    const { outline, edges } = projectFaceVerticesTo2DMm(
      panel.rawVertices,
      panel.normal
    );
    const foldRequired = config.geometry.foldComplexity >= 2;
    const thickMm = roundInt(panel.plateThicknessM * M_TO_MM);

    components.push({
      id: `front-panel-${panel.index}`,
      partCode: `FP-${String(panel.index + 1).padStart(2, '0')}`,
      calloutNumber: calloutCounter++,
      name: `Front Facet Panel ${String(panel.index + 1).padStart(2, '0')}`,
      category: 'FRONT_DECORATIVE_PANEL',
      geometrySource: 'generateFrontPanels',
      generationParams: {
        panelIndex: panel.index,
        foldComplexity: config.geometry.foldComplexity,
        facadePattern: config.geometry.facadePattern ?? 'zigzag',
        depthOffsetCm: panel.depthOffsetCm,
        angleOffsetDeg: config.materials.panelOverrides[panel.index]?.angleOffsetDeg ?? 0,
        revealGapMm: config.finishing.panelGapMm,
      },
      positionMm: {
        x: roundInt(panel.centroid.x * M_TO_MM),
        y: roundInt(panel.centroid.y * M_TO_MM),
        z: roundInt(panel.centroid.z * M_TO_MM),
      },
      rotationDeg: {
        x: round1(panel.inclinationDeg),
        y: 0,
        z: 0,
      },
      widthMm: roundInt(geoData.boundsMm.size.x),
      heightMm: roundInt(geoData.boundsMm.size.y),
      depthMm: roundInt(geoData.boundsMm.size.z),
      thicknessMm: thickMm,
      thicknessKnown: true,
      inclinationDeg: panel.inclinationDeg,
      materialId: panel.material.id,
      materialName: panel.material.name,
      finish: formatFinishLabel(panel.material),
      quantity: 1,
      areaM2: Math.round(panel.areaM2 * 1000) / 1000,
      explodedOffsetMm: {
        x: roundInt(panel.normal.x * 340 * 0.35),
        y: roundInt(panel.normal.y * 340 * 0.2),
        z: roundInt(Math.max(0.18, panel.normal.z) * 340),
      },
      assemblyParentId: 'core',
      assemblyRelationshipNote: `Mounts to front backing plane with ${config.finishing.panelGapMm} mm reveal gap`,
      assemblyRelationshipKnown: true,
      cutouts: [],
      bendInfo: {
        required: foldRequired,
        parametersAvailable: false,
        foldCount: foldRequired ? 3 : 0,
        geometricFoldAngleDeg: panel.inclinationDeg,
        note: foldRequired
          ? '3D pyramidal faceted panel; bend radius, K-factor, and sheet allowance not defined in model'
          : 'Single planar polygonal plate; rake inclination derived from surface normal',
      },
      trueShapeOutlineMm: outline,
      trueShapeEdges: edges,
      manufacturingNotes: `${panel.isAccent ? 'Accent finish; ' : ''}Inclination ${panel.inclinationDeg}°; reveal gap ${config.finishing.panelGapMm} mm`,
      boundsMm: geoData.boundsMm,
      trianglesMm: geoData.trianglesMm,
      featureEdgesMm: geoData.featureEdgesMm,
    });
    panel.geometry.dispose();
  }

  // 3. Side Panels / Open-Desk Legs
  for (const side of sidePanels) {
    const geoData = extractGeometryDataMm(side.geometry);
    const { outline, edges } =
      side.faceVertices.length >= 3
        ? projectFaceVerticesTo2DMm(side.faceVertices, side.faceNormal)
        : buildBoxOutlineAndEdges(geoData.boundsMm.size.z, geoData.boundsMm.size.y);
    const thickMm = roundInt(side.plateThicknessM * M_TO_MM);
    const isLeft = side.side === 'left';

    components.push({
      id: isLeft ? 'side-left' : 'side-right',
      partCode: isLeft ? 'SP-L' : 'SP-R',
      calloutNumber: calloutCounter++,
      name:
        structureStyle === 'desk-open'
          ? isLeft
            ? 'Left Desk Support Leg'
            : 'Right Desk Support Leg'
          : isLeft
          ? 'Left Side Wing Panel'
          : 'Right Side Wing Panel',
      category: structureStyle === 'desk-open' ? 'SUPPORT_STRUCTURE' : 'SIDE_PANEL',
      geometrySource: 'generateSidePanels',
      generationParams: {
        side: side.side,
        shape: config.geometry.sidePanelShape,
        wingTiltDeg: config.geometry.sidePanelAngleDeg,
      },
      positionMm: geoData.boundsMm.center,
      rotationDeg: { x: 0, y: 0, z: side.inclinationDeg },
      widthMm: roundInt(geoData.boundsMm.size.x),
      heightMm: roundInt(geoData.boundsMm.size.y),
      depthMm: roundInt(geoData.boundsMm.size.z),
      thicknessMm: thickMm,
      thicknessKnown: true,
      inclinationDeg: side.inclinationDeg,
      materialId: config.materials.sidePanels.id,
      materialName: config.materials.sidePanels.name,
      finish: formatFinishLabel(config.materials.sidePanels),
      quantity: 1,
      areaM2: Math.round((geoData.boundsMm.size.y / 1000) * (geoData.boundsMm.size.z / 1000) * 100) / 100,
      explodedOffsetMm: { x: isLeft ? -280 : 280, y: 0, z: 0 },
      assemblyParentId: 'core',
      assemblyRelationshipNote: `Attaches laterally to ${isLeft ? 'left' : 'right'} chassis boundary`,
      assemblyRelationshipKnown: true,
      cutouts: [],
      bendInfo: {
        required: config.geometry.sidePanelShape === 'faceted',
        parametersAvailable: false,
        foldCount: config.geometry.sidePanelShape === 'faceted' ? 4 : 0,
        geometricFoldAngleDeg: side.inclinationDeg,
        note: 'Bend radius and allowance not defined in parametric model',
      },
      trueShapeOutlineMm: outline,
      trueShapeEdges: edges,
      manufacturingNotes: `Profile: ${config.geometry.sidePanelShape}; wing angle ${side.inclinationDeg}°`,
      boundsMm: geoData.boundsMm,
      trianglesMm: geoData.trianglesMm,
      featureEdgesMm: geoData.featureEdgesMm,
    });
    side.geometry.dispose();
  }

  // 4. Core & Base / Pedestal Structures matching BaseStructure.tsx
  if (structureStyle === 'table-pedestal') {
    const tableBaseStyle = config.geometry.tableBaseStyle ?? 'twin-prism';
    const legH = Math.max(0.18, facadeTop - 0.015);

    if (tableBaseStyle === 'hexa-column') {
      const colRadiusTop = Math.min(W, D) * 0.24;
      const colRadiusBot = Math.min(W, D) * 0.17;
      const colGeo = new THREE.CylinderGeometry(colRadiusTop, colRadiusBot, legH - 0.02, 6);
      const colData = extractGeometryDataMm(colGeo, [0, legH / 2 + 0.02, 0]);
      colGeo.dispose();
      const footGeo = new THREE.CylinderGeometry(colRadiusTop * 1.45, colRadiusTop * 1.55, 0.028, 6);
      const footData = extractGeometryDataMm(footGeo, [0, 0.014, 0]);
      footGeo.dispose();

      components.push({
        id: 'base',
        partCode: 'BS-01',
        calloutNumber: calloutCounter++,
        name: 'Hexagonal Central Pedestal Column',
        category: 'SUPPORT_STRUCTURE',
        geometrySource: 'BaseStructure.hexa-column',
        generationParams: { sides: 6, radiusTopMm: roundInt(colRadiusTop * 1000), radiusBotMm: roundInt(colRadiusBot * 1000) },
        positionMm: colData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(colData.boundsMm.size.x),
        heightMm: roundInt(colData.boundsMm.size.y),
        depthMm: roundInt(colData.boundsMm.size.z),
        thicknessMm: null,
        thicknessKnown: false,
        inclinationDeg: null,
        materialId: config.materials.base.id,
        materialName: config.materials.base.name,
        finish: formatFinishLabel(config.materials.base),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: -120, z: 0 },
        assemblyParentId: 'countertop',
        assemblyRelationshipNote: 'Central floor pedestal column supporting tabletop',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Hollow/solid internal wall thickness not modeled' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(colData.boundsMm.size.x, colData.boundsMm.size.y).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(colData.boundsMm.size.x, colData.boundsMm.size.y).edges,
        manufacturingNotes: '6-sided tapered column; wall gauge not specified in model',
        boundsMm: colData.boundsMm,
        trianglesMm: colData.trianglesMm,
        featureEdgesMm: colData.featureEdgesMm,
      });

      components.push({
        id: 'base-foot-plate',
        partCode: 'BP-01',
        calloutNumber: calloutCounter++,
        name: 'Hexagonal Base Foot Plate',
        category: 'BASE_PANEL',
        geometrySource: 'BaseStructure.hexa-foot',
        generationParams: { heightMm: 28, sides: 6 },
        positionMm: footData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(footData.boundsMm.size.x),
        heightMm: 28,
        depthMm: roundInt(footData.boundsMm.size.z),
        thicknessMm: 28,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: config.materials.accentFacade.id,
        materialName: config.materials.accentFacade.name,
        finish: formatFinishLabel(config.materials.accentFacade),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: -220, z: 0 },
        assemblyParentId: 'base',
        assemblyRelationshipNote: 'Floor anchor plate beneath central pedestal',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Flat plate' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(footData.boundsMm.size.x, footData.boundsMm.size.z).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(footData.boundsMm.size.x, footData.boundsMm.size.z).edges,
        manufacturingNotes: '28 mm hexagonal floor foot plate',
        boundsMm: footData.boundsMm,
        trianglesMm: footData.trianglesMm,
        featureEdgesMm: footData.featureEdgesMm,
      });
    } else if (tableBaseStyle === 'central-prism') {
      const plinthGeo = new THREE.BoxGeometry(W * 0.56, 0.036, D * 0.52);
      const plinthData = extractGeometryDataMm(plinthGeo, [0, 0.018, 0]);
      plinthGeo.dispose();
      const coreGeo = new THREE.BoxGeometry(W * 0.68, legH * 0.92, D * 0.64);
      const coreData = extractGeometryDataMm(coreGeo, [0, legH * 0.5, 0]);
      coreGeo.dispose();

      components.push({
        id: 'base',
        partCode: 'BS-01',
        calloutNumber: calloutCounter++,
        name: 'Recessed Plinth Base',
        category: 'BASE_PANEL',
        geometrySource: 'BaseStructure.central-prism',
        generationParams: { widthRatio: 0.56, depthRatio: 0.52 },
        positionMm: plinthData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(plinthData.boundsMm.size.x),
        heightMm: 36,
        depthMm: roundInt(plinthData.boundsMm.size.z),
        thicknessMm: 36,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: config.materials.base.id,
        materialName: config.materials.base.name,
        finish: formatFinishLabel(config.materials.base),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: -140, z: 0 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: 'Supports central geometric core box',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Solid plinth envelope' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(plinthData.boundsMm.size.x, plinthData.boundsMm.size.z).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(plinthData.boundsMm.size.x, plinthData.boundsMm.size.z).edges,
        manufacturingNotes: '36 mm floor plinth base',
        boundsMm: plinthData.boundsMm,
        trianglesMm: plinthData.trianglesMm,
        featureEdgesMm: plinthData.featureEdgesMm,
      });

      components.push({
        id: 'core',
        partCode: 'CR-01',
        calloutNumber: calloutCounter++,
        name: 'Central Prism Structural Core',
        category: 'MAIN_STRUCTURAL_PANEL',
        geometrySource: 'BaseStructure.central-prism-core',
        generationParams: { widthRatio: 0.68, depthRatio: 0.64 },
        positionMm: coreData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(coreData.boundsMm.size.x),
        heightMm: roundInt(coreData.boundsMm.size.y),
        depthMm: roundInt(coreData.boundsMm.size.z),
        thicknessMm: null,
        thicknessKnown: false,
        inclinationDeg: 0,
        materialId: config.materials.core.id,
        materialName: config.materials.core.name,
        finish: formatFinishLabel(config.materials.core),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: 0, z: -120 },
        assemblyParentId: null,
        assemblyRelationshipNote: 'Central load-bearing pedestal carcass',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Internal wall thickness not modeled (envelope box)' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(coreData.boundsMm.size.x, coreData.boundsMm.size.y).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(coreData.boundsMm.size.x, coreData.boundsMm.size.y).edges,
        manufacturingNotes: 'Envelope dimensions only; internal framing thickness undefined',
        boundsMm: coreData.boundsMm,
        trianglesMm: coreData.trianglesMm,
        featureEdgesMm: coreData.featureEdgesMm,
      });
    } else if (tableBaseStyle === 'split-trestle' || tableBaseStyle === 'folded-ribbon') {
      const plates: THREE.BufferGeometry[] = [];
      const legHTarget = Math.max(0.18, facadeTop - 0.01);
      let thick = 0.032;
      if (tableBaseStyle === 'split-trestle') {
        const xOuter = W * 0.36;
        const xInner = W * 0.14;
        const zSpan = D * 0.34;
        const wings = [
          [new THREE.Vector3(-xInner, 0, -zSpan * 0.4), new THREE.Vector3(-xInner, 0, zSpan * 0.4), new THREE.Vector3(-xOuter, legHTarget, zSpan * 0.8), new THREE.Vector3(-xOuter, legHTarget, -zSpan * 0.8)],
          [new THREE.Vector3(-xOuter * 0.82, 0, zSpan * 0.65), new THREE.Vector3(-xOuter * 0.82, 0, -zSpan * 0.65), new THREE.Vector3(-xInner * 0.6, legHTarget, -zSpan * 0.28), new THREE.Vector3(-xInner * 0.6, legHTarget, zSpan * 0.28)],
          [new THREE.Vector3(xInner, 0, zSpan * 0.4), new THREE.Vector3(xInner, 0, -zSpan * 0.4), new THREE.Vector3(xOuter, legHTarget, -zSpan * 0.8), new THREE.Vector3(xOuter, legHTarget, zSpan * 0.8)],
          [new THREE.Vector3(xOuter * 0.82, 0, -zSpan * 0.65), new THREE.Vector3(xOuter * 0.82, 0, zSpan * 0.65), new THREE.Vector3(xInner * 0.6, legHTarget, zSpan * 0.28), new THREE.Vector3(xInner * 0.6, legHTarget, -zSpan * 0.28)],
        ];
        for (const w of wings) plates.push(buildThickPolygonalPlate(w, thick, bevelM, 0));
      } else {
        thick = 0.026;
        const xL = -W * 0.38;
        const xMid = -W * 0.04;
        const xR = W * 0.38;
        const zF = D * 0.36;
        const zB = -D * 0.36;
        plates.push(buildThickPolygonalPlate([new THREE.Vector3(xL, 0, zF), new THREE.Vector3(xL + 0.14, 0, zB), new THREE.Vector3(xMid, legHTarget, zB * 0.8), new THREE.Vector3(xMid - 0.12, legHTarget, zF * 0.85)], thick, bevelM, 0));
        plates.push(buildThickPolygonalPlate([new THREE.Vector3(xMid - 0.08, 0, zB * 0.85), new THREE.Vector3(xMid + 0.08, 0, zF * 0.85), new THREE.Vector3(xR - 0.12, legHTarget, zF * 0.75), new THREE.Vector3(xR, legHTarget, zB * 0.85)], thick, bevelM, 0));
        plates.push(buildThickPolygonalPlate([new THREE.Vector3(xR - 0.05, 0, -zF * 0.7), new THREE.Vector3(xR + 0.02, 0, zF * 0.7), new THREE.Vector3(xR, legHTarget, zF * 0.85), new THREE.Vector3(xR - 0.06, legHTarget, -zF * 0.85)], thick, bevelM, 0));
      }
      const mergedPedestal = mergeFlatGeometries(plates);
      const pedData = extractGeometryDataMm(mergedPedestal);
      mergedPedestal.dispose();

      const spineGeo = new THREE.BoxGeometry(W * 0.78, 0.05, D * 0.24);
      const spineData = extractGeometryDataMm(spineGeo, [0, facadeTop - 0.04, 0]);
      spineGeo.dispose();

      components.push({
        id: 'base',
        partCode: 'BS-01',
        calloutNumber: calloutCounter++,
        name: tableBaseStyle === 'split-trestle' ? 'Folded V-Trestle Support Assembly' : 'Folded Ribbon Pedestal Assembly',
        category: 'SUPPORT_STRUCTURE',
        geometrySource: `BaseStructure.${tableBaseStyle}`,
        generationParams: { style: tableBaseStyle, plateThicknessMm: roundInt(thick * 1000) },
        positionMm: pedData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(pedData.boundsMm.size.x),
        heightMm: roundInt(pedData.boundsMm.size.y),
        depthMm: roundInt(pedData.boundsMm.size.z),
        thicknessMm: roundInt(thick * 1000),
        thicknessKnown: true,
        inclinationDeg: null,
        materialId: config.materials.base.id,
        materialName: config.materials.base.name,
        finish: formatFinishLabel(config.materials.base),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: -150, z: 0 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: 'Connects under structural spine beneath countertop',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: true, parametersAvailable: false, foldCount: tableBaseStyle === 'split-trestle' ? 4 : 3, geometricFoldAngleDeg: null, note: 'Angled steel blades; bend/weld spec not defined' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(pedData.boundsMm.size.x, pedData.boundsMm.size.y).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(pedData.boundsMm.size.x, pedData.boundsMm.size.y).edges,
        manufacturingNotes: `${roundInt(thick * 1000)} mm folded plates; weld/fastener schedule unavailable`,
        boundsMm: pedData.boundsMm,
        trianglesMm: pedData.trianglesMm,
        featureEdgesMm: pedData.featureEdgesMm,
      });

      components.push({
        id: 'core',
        partCode: 'CR-01',
        calloutNumber: calloutCounter++,
        name: 'Under-Top Structural Spine',
        category: 'SUPPORT_STRUCTURE',
        geometrySource: 'BaseStructure.spine',
        generationParams: { heightMm: 50 },
        positionMm: spineData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(spineData.boundsMm.size.x),
        heightMm: 50,
        depthMm: roundInt(spineData.boundsMm.size.z),
        thicknessMm: 50,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: config.materials.core.id,
        materialName: config.materials.core.name,
        finish: formatFinishLabel(config.materials.core),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: 40, z: 0 },
        assemblyParentId: 'countertop',
        assemblyRelationshipNote: 'Horizontal structural spine beam under tabletop',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Box beam' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(spineData.boundsMm.size.x, spineData.boundsMm.size.y).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(spineData.boundsMm.size.x, spineData.boundsMm.size.y).edges,
        manufacturingNotes: '50 mm structural support spine beam',
        boundsMm: spineData.boundsMm,
        trianglesMm: spineData.trianglesMm,
        featureEdgesMm: spineData.featureEdgesMm,
      });
    } else {
      // twin-prism default
      const legSpanX = W * 0.3;
      const beamGeo = new THREE.BoxGeometry(W * 0.68, 0.08, 0.18);
      const beamData = extractGeometryDataMm(beamGeo, [0, H * 0.56, 0]);
      beamGeo.dispose();

      const legGeos: THREE.BufferGeometry[] = [];
      for (const lx of [-legSpanX, legSpanX]) {
        const col = new THREE.CylinderGeometry(D * 0.16, D * 0.25, legH, 6).toNonIndexed();
        col.translate(lx, legH / 2, 0);
        const ft = new THREE.CylinderGeometry(D * 0.27, D * 0.29, 0.024, 6).toNonIndexed();
        ft.translate(lx, 0.012, 0);
        legGeos.push(col, ft);
      }
      const mergedLegs = mergeFlatGeometries(legGeos);
      const legsData = extractGeometryDataMm(mergedLegs);
      mergedLegs.dispose();

      components.push({
        id: 'base',
        partCode: 'BS-01',
        calloutNumber: calloutCounter++,
        name: 'Twin Prism Pedestal Columns (Pair)',
        category: 'SUPPORT_STRUCTURE',
        geometrySource: 'BaseStructure.twin-prism',
        generationParams: { columnCount: 2, legSpanXMm: roundInt(legSpanX * 1000) },
        positionMm: legsData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(legsData.boundsMm.size.x),
        heightMm: roundInt(legsData.boundsMm.size.y),
        depthMm: roundInt(legsData.boundsMm.size.z),
        thicknessMm: null,
        thicknessKnown: false,
        inclinationDeg: null,
        materialId: config.materials.base.id,
        materialName: config.materials.base.name,
        finish: formatFinishLabel(config.materials.base),
        quantity: 2,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: -120, z: 0 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: 'Twin hexagonal pedestals joined by central crossbeam',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Hollow/solid wall thickness not modeled' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(legsData.boundsMm.size.x, legsData.boundsMm.size.y).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(legsData.boundsMm.size.x, legsData.boundsMm.size.y).edges,
        manufacturingNotes: 'Pair of 6-sided tapered columns; wall gauge undefined',
        boundsMm: legsData.boundsMm,
        trianglesMm: legsData.trianglesMm,
        featureEdgesMm: legsData.featureEdgesMm,
      });

      components.push({
        id: 'core',
        partCode: 'CR-01',
        calloutNumber: calloutCounter++,
        name: 'Pedestal Crossbeam Spine',
        category: 'SUPPORT_STRUCTURE',
        geometrySource: 'BaseStructure.twin-prism-beam',
        generationParams: { beamHeightMm: 80, beamDepthMm: 180 },
        positionMm: beamData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(beamData.boundsMm.size.x),
        heightMm: 80,
        depthMm: 180,
        thicknessMm: 80,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: config.materials.core.id,
        materialName: config.materials.core.name,
        finish: formatFinishLabel(config.materials.core),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: 0, z: -120 },
        assemblyParentId: null,
        assemblyRelationshipNote: 'Horizontal tie beam linking twin columns',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Structural beam' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(beamData.boundsMm.size.x, 80).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(beamData.boundsMm.size.x, 80).edges,
        manufacturingNotes: '180×80 mm horizontal tie beam',
        boundsMm: beamData.boundsMm,
        trianglesMm: beamData.trianglesMm,
        featureEdgesMm: beamData.featureEdgesMm,
      });
    }
  } else if (structureStyle === 'desk-open') {
    const apronH = Math.min(0.22, Math.max(0.12, (facadeTop - baseH) * 0.28));
    const apronCenterY = facadeTop - apronH / 2;

    const corePieces: THREE.BufferGeometry[] = [];
    const apronGeo = new THREE.BoxGeometry(W * 0.9, apronH, 0.032).toNonIndexed();
    apronGeo.translate(0, apronCenterY, D * 0.24);
    corePieces.push(apronGeo);

    const railGeo = new THREE.BoxGeometry(W * 0.88, 0.045, 0.08).toNonIndexed();
    railGeo.translate(0, facadeTop - 0.035, 0);
    corePieces.push(railGeo);

    if ((config.geometry.deskLegStyle ?? 'blade') === 'truss') {
      const tieGeo = new THREE.BoxGeometry(W * 0.88, 0.036, 0.036).toNonIndexed();
      tieGeo.translate(0, H * 0.32, -D * 0.26);
      corePieces.push(tieGeo);
    }

    const mergedCore = mergeFlatGeometries(corePieces);
    const coreData = extractGeometryDataMm(mergedCore);
    mergedCore.dispose();

    components.push({
      id: 'core',
      partCode: 'CR-01',
      calloutNumber: calloutCounter++,
      name: 'Desk Apron & Cross-Rail Frame',
      category: 'MAIN_STRUCTURAL_PANEL',
      geometrySource: 'BaseStructure.desk-open',
      generationParams: { apronHeightMm: roundInt(apronH * 1000), apronThicknessMm: 32 },
      positionMm: coreData.boundsMm.center,
      rotationDeg: { x: 0, y: 0, z: 0 },
      widthMm: roundInt(W * 0.9 * 1000),
      heightMm: roundInt(apronH * 1000),
      depthMm: roundInt(coreData.boundsMm.size.z),
      thicknessMm: 32,
      thicknessKnown: true,
      inclinationDeg: 0,
      materialId: config.materials.core.id,
      materialName: config.materials.core.name,
      finish: formatFinishLabel(config.materials.core),
      quantity: 1,
      areaM2: Math.round(W * 0.9 * apronH * 100) / 100,
      explodedOffsetMm: { x: 0, y: 0, z: -160 },
      assemblyParentId: null,
      assemblyRelationshipNote: 'Central structural beam and front modesty apron backing',
      assemblyRelationshipKnown: true,
      cutouts: [],
      bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Planar apron & rail' },
      trueShapeOutlineMm: buildBoxOutlineAndEdges(W * 0.9 * 1000, apronH * 1000).outline,
      trueShapeEdges: buildBoxOutlineAndEdges(W * 0.9 * 1000, apronH * 1000).edges,
      manufacturingNotes: '32 mm front apron plate + 45×80 mm under-top rail',
      boundsMm: coreData.boundsMm,
      trianglesMm: coreData.trianglesMm,
      featureEdgesMm: coreData.featureEdgesMm,
    });

    if (config.accessories.storagePedestal) {
      const pedW = Math.min(0.42, W * 0.26);
      const pedH = facadeTop * 0.56;
      const pedD = D * 0.68;
      const pedGeo = new THREE.BoxGeometry(pedW, pedH, pedD);
      const pedData = extractGeometryDataMm(pedGeo, [-W * 0.29, (facadeTop - 0.04) * 0.52, -0.04]);
      pedGeo.dispose();

      components.push({
        id: 'storage-pedestal',
        partCode: 'DR-01',
        calloutNumber: calloutCounter++,
        name: 'Under-Desk 3-Drawer Pedestal',
        category: 'DRAWER',
        geometrySource: 'BaseStructure.deskStoragePedestal',
        generationParams: { drawerCount: 3 },
        positionMm: pedData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(pedW * 1000),
        heightMm: roundInt(pedH * 1000),
        depthMm: roundInt(pedD * 1000),
        thicknessMm: null,
        thicknessKnown: false,
        inclinationDeg: 0,
        materialId: config.materials.base.id,
        materialName: config.materials.base.name,
        finish: formatFinishLabel(config.materials.base),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: -80, z: -240 },
        assemblyParentId: 'countertop',
        assemblyRelationshipNote: 'Suspended/floor-mounted under left side of desktop',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Drawer slide hardware & cabinet wall thickness not modeled' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(pedW * 1000, pedH * 1000).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(pedW * 1000, pedH * 1000).edges,
        manufacturingNotes: '3-drawer cabinet envelope; runner/hardware SKUs not defined',
        boundsMm: pedData.boundsMm,
        trianglesMm: pedData.trianglesMm,
        featureEdgesMm: pedData.featureEdgesMm,
      });
    }
  } else {
    // Counter archetype: Base + Core + Accessories
    const baseW = Math.max(0.4, W - 0.14);
    const baseD = Math.max(0.25, D - 0.14);
    const footClearance = config.finishing.levelingFeetVisible ? 0.016 : 0;
    const effectiveBaseH = Math.max(0.03, baseH - footClearance);
    const staffDeskY = Math.min(0.75, facadeTop - 0.14);
    const hasStaffRecess = H >= 0.88;

    const baseParts: THREE.BufferGeometry[] = [];
    const plinthGeo = new THREE.BoxGeometry(baseW, effectiveBaseH, baseD).toNonIndexed();
    plinthGeo.translate(0, footClearance + effectiveBaseH / 2, -0.02);
    baseParts.push(plinthGeo);

    if (config.finishing.levelingFeetVisible) {
      const xEdge = baseW / 2 - 0.06;
      const zEdge = baseD / 2 - 0.05;
      for (const [fx, fy, fz] of [
        [-xEdge, 0.008, -zEdge],
        [xEdge, 0.008, -zEdge],
        [-xEdge, 0.008, zEdge],
        [xEdge, 0.008, zEdge],
      ]) {
        const foot = new THREE.CylinderGeometry(0.022, 0.026, 0.016, 12).toNonIndexed();
        foot.translate(fx, fy, fz);
        baseParts.push(foot);
      }
    }
    const mergedBase = mergeFlatGeometries(baseParts);
    const baseData = extractGeometryDataMm(mergedBase);
    mergedBase.dispose();

    components.push({
      id: 'base',
      partCode: 'BS-01',
      calloutNumber: calloutCounter++,
      name: 'Recessed Toe-Kick Base Plinth',
      category: 'BASE_PANEL',
      geometrySource: 'BaseStructure.plinth',
      generationParams: {
        levelingFeetVisible: config.finishing.levelingFeetVisible,
        footHeightMm: config.finishing.levelingFeetVisible ? 16 : 0,
      },
      positionMm: baseData.boundsMm.center,
      rotationDeg: { x: 0, y: 0, z: 0 },
      widthMm: roundInt(baseW * 1000),
      heightMm: roundInt(baseH * 1000),
      depthMm: roundInt(baseD * 1000),
      thicknessMm: null,
      thicknessKnown: false,
      inclinationDeg: 0,
      materialId: config.materials.base.id,
      materialName: config.materials.base.name,
      finish: formatFinishLabel(config.materials.base),
      quantity: 1,
      areaM2: null,
      explodedOffsetMm: { x: 0, y: -120, z: 0 },
      assemblyParentId: 'core',
      assemblyRelationshipNote: 'Floor-contact recessed plinth supporting main carcass',
      assemblyRelationshipKnown: true,
      cutouts: [],
      bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Plinth box envelope; sheet gauge not defined' },
      trueShapeOutlineMm: buildBoxOutlineAndEdges(baseW * 1000, baseH * 1000).outline,
      trueShapeEdges: buildBoxOutlineAndEdges(baseW * 1000, baseH * 1000).edges,
      manufacturingNotes: `Inset 70 mm per side${config.finishing.levelingFeetVisible ? '; includes 4× 16 mm leveling feet' : ''}`,
      boundsMm: baseData.boundsMm,
      trianglesMm: baseData.trianglesMm,
      featureEdgesMm: baseData.featureEdgesMm,
    });

    // Core Carcass
    const coreGeos: THREE.BufferGeometry[] = [];
    const frontBackingH = Math.max(0.15, facadeTop - baseH - 0.004);
    const backing = new THREE.BoxGeometry(W - 0.03, frontBackingH, 0.036).toNonIndexed();
    backing.translate(0, baseH + (facadeTop - baseH) / 2, coreFrontZ);
    coreGeos.push(backing);

    if (hasStaffRecess) {
      const workSurf = new THREE.BoxGeometry(W - 0.05, 0.032, coreDepth).toNonIndexed();
      workSurf.translate(0, staffDeskY, coreCenterZ);
      coreGeos.push(workSurf);
      for (const px of [-W * 0.45, W * 0.45]) {
        const up = new THREE.BoxGeometry(0.028, facadeTop - baseH - 0.01, coreDepth * 0.92).toNonIndexed();
        up.translate(px, baseH + (facadeTop - baseH) / 2, coreCenterZ);
        coreGeos.push(up);
      }
    } else {
      const solidCore = new THREE.BoxGeometry(W - 0.06, facadeTop - baseH - 0.01, coreDepth).toNonIndexed();
      solidCore.translate(0, baseH + (facadeTop - baseH) / 2, coreCenterZ);
      coreGeos.push(solidCore);
    }

    const mergedCore = mergeFlatGeometries(coreGeos);
    const coreData = extractGeometryDataMm(mergedCore);
    mergedCore.dispose();

    components.push({
      id: 'core',
      partCode: 'CR-01',
      calloutNumber: calloutCounter++,
      name: hasStaffRecess ? 'Main Structural Carcass & Staff Desk' : 'Main Structural Carcass',
      category: 'MAIN_STRUCTURAL_PANEL',
      geometrySource: 'BaseStructure.core',
      generationParams: {
        frontPlateThickMm: 36,
        staffRecess: hasStaffRecess,
        staffDeskHeightMm: hasStaffRecess ? roundInt(staffDeskY * 1000) : 0,
      },
      positionMm: coreData.boundsMm.center,
      rotationDeg: { x: 0, y: 0, z: 0 },
      widthMm: roundInt(coreData.boundsMm.size.x),
      heightMm: roundInt(coreData.boundsMm.size.y),
      depthMm: roundInt(coreData.boundsMm.size.z),
      thicknessMm: 36,
      thicknessKnown: true,
      inclinationDeg: 0,
      materialId: config.materials.core.id,
      materialName: config.materials.core.name,
      finish: formatFinishLabel(config.materials.core),
      quantity: 1,
      areaM2: Math.round((W - 0.03) * frontBackingH * 100) / 100,
      explodedOffsetMm: { x: 0, y: 0, z: -160 },
      assemblyParentId: null,
      assemblyRelationshipNote: 'Primary structural chassis carrying front facade, side panels, and countertop',
      assemblyRelationshipKnown: true,
      cutouts: [],
      bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Carcass plates (36 mm backing, 32 mm desk, 28 mm uprights)' },
      trueShapeOutlineMm: buildBoxOutlineAndEdges(coreData.boundsMm.size.x, coreData.boundsMm.size.y).outline,
      trueShapeEdges: buildBoxOutlineAndEdges(coreData.boundsMm.size.x, coreData.boundsMm.size.y).edges,
      manufacturingNotes: hasStaffRecess
        ? `36 mm front structural backing; 32 mm internal staff desk at +${roundInt(staffDeskY * 1000)} mm`
        : '36 mm front backing + closed core carcass',
      boundsMm: coreData.boundsMm,
      trianglesMm: coreData.trianglesMm,
      featureEdgesMm: coreData.featureEdgesMm,
    });

    if (config.finishing.seamShadowTrim) {
      const trimGeo = new THREE.BoxGeometry(W - 0.04, Math.max(0.14, facadeTop - baseH - 0.01), 0.008);
      const trimData = extractGeometryDataMm(trimGeo, [0, baseH + (facadeTop - baseH) / 2, coreFrontZ + 0.02]);
      trimGeo.dispose();

      components.push({
        id: 'seam-shadow-trim',
        partCode: 'TR-02',
        calloutNumber: calloutCounter++,
        name: 'Recessed Seam Shadow Backing Trim',
        category: 'DECORATIVE_TRIM',
        geometrySource: 'BaseStructure.seamShadowTrim',
        generationParams: { thicknessMm: 8 },
        positionMm: trimData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(trimData.boundsMm.size.x),
        heightMm: roundInt(trimData.boundsMm.size.y),
        depthMm: 8,
        thicknessMm: 8,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: 'matte-black-metal',
        materialName: 'Shadow Backing Matte Dark',
        finish: 'matte dark architectural',
        quantity: 1,
        areaM2: Math.round((W - 0.04) * Math.max(0.14, facadeTop - baseH - 0.01) * 100) / 100,
        explodedOffsetMm: { x: 0, y: 0, z: -60 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: 'Mounts directly onto front of backing plate behind reveal seams',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Flat 8 mm trim backing sheet' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(trimData.boundsMm.size.x, trimData.boundsMm.size.y).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(trimData.boundsMm.size.x, trimData.boundsMm.size.y).edges,
        manufacturingNotes: '8 mm dark recessed reveal backing panel',
        boundsMm: trimData.boundsMm,
        trianglesMm: trimData.trianglesMm,
        featureEdgesMm: trimData.featureEdgesMm,
      });
    }

    if (config.accessories.storagePedestal && hasStaffRecess) {
      const pedW = Math.min(0.46, W * 0.28);
      const pedH = Math.max(0.28, staffDeskY - baseH - 0.04);
      const pedD = Math.min(0.48, coreDepth * 0.78);
      const pedGeo = new THREE.BoxGeometry(pedW, pedH, pedD);
      const pedData = extractGeometryDataMm(pedGeo, [-W * 0.28, baseH + (staffDeskY - baseH) / 2 - 0.01, coreCenterZ - coreDepth * 0.08]);
      pedGeo.dispose();

      components.push({
        id: 'storage-pedestal',
        partCode: 'DR-01',
        calloutNumber: calloutCounter++,
        name: 'Staff-Side 3-Drawer Pedestal',
        category: 'DRAWER',
        geometrySource: 'BaseStructure.storagePedestal',
        generationParams: { drawerCount: 3 },
        positionMm: pedData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(pedW * 1000),
        heightMm: roundInt(pedH * 1000),
        depthMm: roundInt(pedD * 1000),
        thicknessMm: null,
        thicknessKnown: false,
        inclinationDeg: 0,
        materialId: config.materials.base.id,
        materialName: config.materials.base.name,
        finish: formatFinishLabel(config.materials.base),
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: 0, z: -320 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: 'Mounts under staff work surface inside carcass recess',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Cabinet envelope; drawer slide hardware not modeled' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(pedW * 1000, pedH * 1000).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(pedW * 1000, pedH * 1000).edges,
        manufacturingNotes: '3-drawer staff pedestal; slide hardware & carcass wall gauge undefined',
        boundsMm: pedData.boundsMm,
        trianglesMm: pedData.trianglesMm,
        featureEdgesMm: pedData.featureEdgesMm,
      });
    }

    if (config.accessories.transactionRiser) {
      const riserH = config.accessories.riserHeightCm / 100;
      const topY = countertop.topY;
      const zOff = D * 0.22;
      const riserParts: THREE.BufferGeometry[] = [];
      const brkL = new THREE.BoxGeometry(0.024, riserH, 0.24).toNonIndexed();
      brkL.translate(-(W * 0.34), topY + riserH / 2, zOff);
      const brkR = new THREE.BoxGeometry(0.024, riserH, 0.24).toNonIndexed();
      brkR.translate(W * 0.34, topY + riserH / 2, zOff);
      const shelf = new THREE.BoxGeometry(W * 0.78, 0.03, 0.32).toNonIndexed();
      shelf.translate(0, topY + riserH + 0.015, zOff + 0.02);
      riserParts.push(brkL, brkR, shelf);
      const mergedRiser = mergeFlatGeometries(riserParts);
      const riserData = extractGeometryDataMm(mergedRiser);
      mergedRiser.dispose();

      components.push({
        id: 'transaction-riser',
        partCode: 'SH-01',
        calloutNumber: calloutCounter++,
        name: 'Transaction Riser Counter Shelf',
        category: 'SHELF',
        geometrySource: 'Countertop.transactionRiser',
        generationParams: { riserHeightMm: roundInt(riserH * 1000), shelfThicknessMm: 30, bracketWidthMm: 24 },
        positionMm: riserData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(W * 0.78 * 1000),
        heightMm: roundInt((riserH + 0.03) * 1000),
        depthMm: 320,
        thicknessMm: 30,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: config.materials.countertop.id,
        materialName: config.materials.countertop.name,
        finish: formatFinishLabel(config.materials.countertop),
        quantity: 1,
        areaM2: Math.round(W * 0.78 * 0.32 * 100) / 100,
        explodedOffsetMm: { x: 0, y: 400, z: 0 },
        assemblyParentId: 'countertop',
        assemblyRelationshipNote: 'Mounts onto main countertop with 2× 24 mm vertical riser supports',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Flat shelf slab + 2 vertical brackets' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(W * 0.78 * 1000, 320).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(W * 0.78 * 1000, 320).edges,
        manufacturingNotes: `30 mm top shelf raised +${roundInt(riserH * 1000)} mm above countertop on 24 mm supports`,
        boundsMm: riserData.boundsMm,
        trianglesMm: riserData.trianglesMm,
        featureEdgesMm: riserData.featureEdgesMm,
      });
    }

    if (config.accessories.bagShelf) {
      const shelfGeo = new THREE.BoxGeometry(W * 0.56, 0.022, 0.16);
      const shelfY = Math.max(baseH + 0.28, facadeTop * 0.62);
      const shelfZ = D / 2 + (config.geometry.panelDepthCm / 100) * 0.65 + 0.07;
      const shelfData = extractGeometryDataMm(shelfGeo, [0, shelfY, shelfZ]);
      shelfGeo.dispose();

      components.push({
        id: 'bag-shelf',
        partCode: 'SH-02',
        calloutNumber: calloutCounter++,
        name: 'Front Visitor Bag Ledge',
        category: 'SHELF',
        geometrySource: 'BaseStructure.bagShelf',
        generationParams: { thicknessMm: 22, depthMm: 160 },
        positionMm: shelfData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(W * 0.56 * 1000),
        heightMm: 22,
        depthMm: 160,
        thicknessMm: 22,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: config.materials.accentFacade.id,
        materialName: config.materials.accentFacade.name,
        finish: formatFinishLabel(config.materials.accentFacade),
        quantity: 1,
        areaM2: Math.round(W * 0.56 * 0.16 * 100) / 100,
        explodedOffsetMm: { x: 0, y: 0, z: 420 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: 'Cantilevered visitor ledge projecting forward from front facade',
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Cantilever bracket detail not modeled' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(W * 0.56 * 1000, 160).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(W * 0.56 * 1000, 160).edges,
        manufacturingNotes: '22 mm thick cantilevered visitor shelf',
        boundsMm: shelfData.boundsMm,
        trianglesMm: shelfData.trianglesMm,
        featureEdgesMm: shelfData.featureEdgesMm,
      });
    }
  }

  // 5. LED Channels (if enabled)
  if (config.led.enabled) {
    const stripThick = Math.max(0.008, config.led.stripWidthMm / 1000);
    const showBaseLed =
      config.led.position === 'under-base' || config.led.position === 'base-and-counter';
    const showCounterLed =
      config.led.position === 'under-counter' || config.led.position === 'base-and-counter';

    const ledGeos: THREE.BufferGeometry[] = [];
    let totalLenMm = 0;

    if (showBaseLed && structureStyle === 'counter') {
      const fLen = W - 0.12;
      const sLen = D - 0.16;
      totalLenMm += roundInt((fLen + 2 * sLen) * 1000);
      const fg = new THREE.BoxGeometry(fLen, stripThick * 0.55, stripThick).toNonIndexed();
      fg.translate(0, baseH - 0.01, D / 2 - 0.055);
      ledGeos.push(fg);
      for (const sign of [-1, 1]) {
        const sg = new THREE.BoxGeometry(stripThick, stripThick * 0.55, sLen).toNonIndexed();
        sg.translate(sign * (W / 2 - 0.055), baseH - 0.01, 0);
        ledGeos.push(sg);
      }
    }

    if (showCounterLed || (showBaseLed && structureStyle !== 'counter')) {
      const len = W * 0.92 + overhang * 0.3;
      totalLenMm += roundInt(len * 1000);
      const zFront = D / 2 - Math.min(overhang * 0.55, D * 0.16) + 0.015;
      const cg = new THREE.BoxGeometry(len, stripThick * 0.5, stripThick * 0.85).toNonIndexed();
      cg.translate(
        0,
        H - topT - 0.008,
        structureStyle === 'desk-open' ? -D * 0.42 : zFront + Math.min(overhang * 0.45, 0.08)
      );
      ledGeos.push(cg);
    }

    if (ledGeos.length > 0) {
      const mergedLed = mergeFlatGeometries(ledGeos);
      const ledData = extractGeometryDataMm(mergedLed);
      mergedLed.dispose();

      components.push({
        id: 'led-channel',
        partCode: 'LD-01',
        calloutNumber: calloutCounter++,
        name: `Integrated LED Channel (${config.led.position})`,
        category: 'LED_CHANNEL',
        geometrySource: 'LEDLighting',
        generationParams: {
          position: config.led.position,
          stripWidthMm: config.led.stripWidthMm,
          colorHex: config.led.color,
        },
        positionMm: ledData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: 0 },
        widthMm: roundInt(ledData.boundsMm.size.x),
        heightMm: roundInt(config.led.stripWidthMm * 0.55),
        depthMm: config.led.stripWidthMm,
        thicknessMm: config.led.stripWidthMm,
        thicknessKnown: true,
        inclinationDeg: 0,
        materialId: 'led-emitter',
        materialName: `LED Diffuser (${config.led.color})`,
        finish: `emissive ${config.led.color}`,
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: { x: 0, y: 80, z: 180 },
        assemblyParentId: 'core',
        assemblyRelationshipNote: `Recessed lighting channel (${config.led.position}); electrical wiring & driver not modeled`,
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Linear diffuser channel' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(totalLenMm, config.led.stripWidthMm).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(totalLenMm, config.led.stripWidthMm).edges,
        manufacturingNotes: `Total strip run ~${totalLenMm} mm, channel width ${config.led.stripWidthMm} mm; voltage/wattage not modeled`,
        boundsMm: ledData.boundsMm,
        trianglesMm: ledData.trianglesMm,
        featureEdgesMm: ledData.featureEdgesMm,
      });
    }
  }

  // 6. Branding Elements (when present & visible)
  const visibleBrandings = (config.branding ?? []).filter((b) => b.visible);
  if (visibleBrandings.length > 0) {
    const frontPanelsFresh = generateFrontPanels(config);
    const countertopFresh = generateCountertop(config);
    const sidePanelsFresh = generateSidePanels(config);
    const surfaces = buildBrandingSurfaces(
      config,
      frontPanelsFresh,
      countertopFresh,
      sidePanelsFresh,
      0
    );

    visibleBrandings.forEach((b, idx) => {
      const surf = surfaces.get(b.surfaceId);
      if (!surf) return;

      const approxW_M =
        b.type === 'text'
          ? Math.max(0.12, (b.fontSizeCm / 100) * Math.max(1.5, b.text.trim().length * 0.58)) *
            b.scale.widthScale
          : Math.min(surf.safeWidthM * 0.92, Math.max(0.1, (b.fontSizeCm / 100) * 2.4)) *
            b.scale.widthScale;
      const approxH_M =
        b.type === 'text'
          ? Math.max(0.04, (b.fontSizeCm / 100) * 1.15) * b.scale.heightScale
          : approxW_M / Math.max(0.15, b.imageAspectRatio ?? 1);
      const isExtruded =
        b.style === 'raised-3d' || b.style === 'metallic-3d' || b.style === 'backlit';
      const depthM = isExtruded ? Math.max(0.004, b.extrusionDepthMm / 1000) : 0.003;

      const worldPos = surf.baseCenter
        .clone()
        .addScaledVector(surf.tangentU, b.position.xCm / 100)
        .addScaledVector(surf.tangentV, b.position.yCm / 100)
        .addScaledVector(surf.normal, b.position.offsetMm / 1000 + depthM * 0.5);

      const box = new THREE.BoxGeometry(approxW_M, approxH_M, depthM);
      const mat = new THREE.Matrix4().compose(
        worldPos,
        surf.quaternion.clone().multiply(
          new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(0, 0, 1),
            THREE.MathUtils.degToRad(b.rotationDeg)
          )
        ),
        new THREE.Vector3(1, 1, 1)
      );
      box.applyMatrix4(mat);
      const bData = extractGeometryDataMm(box);
      box.dispose();

      const wMm = roundInt(approxW_M * 1000);
      const hMm = roundInt(approxH_M * 1000);

      components.push({
        id: `branding-${b.id}`,
        partCode: `BR-${String(idx + 1).padStart(2, '0')}`,
        calloutNumber: calloutCounter++,
        name: `Branding: ${b.type === 'text' ? b.text.trim().slice(0, 22) || b.name : b.name}`,
        category: 'BRANDING_ELEMENT',
        geometrySource: 'BrandingLayer',
        generationParams: {
          surfaceId: b.surfaceId,
          style: b.style,
          type: b.type,
          rotationDeg: b.rotationDeg,
        },
        positionMm: bData.boundsMm.center,
        rotationDeg: { x: 0, y: 0, z: b.rotationDeg },
        widthMm: wMm,
        heightMm: hMm,
        depthMm: isExtruded ? b.extrusionDepthMm : 0,
        thicknessMm: isExtruded ? b.extrusionDepthMm : null,
        thicknessKnown: isExtruded,
        inclinationDeg: null,
        materialId: b.material.id,
        materialName: b.material.name,
        finish: `${b.style} · ${formatFinishLabel(b.material)}`,
        quantity: 1,
        areaM2: null,
        explodedOffsetMm: {
          x: roundInt(surf.normal.x * 460),
          y: roundInt(surf.normal.y * 460),
          z: roundInt(surf.normal.z * 460),
        },
        assemblyParentId: b.surfaceId,
        assemblyRelationshipNote: `Applied to surface ${b.surfaceId} (${b.style})`,
        assemblyRelationshipKnown: true,
        cutouts: [],
        bendInfo: { required: false, parametersAvailable: false, foldCount: 0, geometricFoldAngleDeg: null, note: 'Graphic/emblem element' },
        trueShapeOutlineMm: buildBoxOutlineAndEdges(wMm, hMm).outline,
        trueShapeEdges: buildBoxOutlineAndEdges(wMm, hMm).edges,
        manufacturingNotes: `${b.style}; ${isExtruded ? `extrusion ${b.extrusionDepthMm} mm` : 'surface application'}`,
        boundsMm: bData.boundsMm,
        trianglesMm: bData.trianglesMm,
        featureEdgesMm: bData.featureEdgesMm,
      });
    });

    frontPanelsFresh.forEach((p) => p.geometry.dispose());
    countertopFresh.geometry.dispose();
    sidePanelsFresh.forEach((s) => s.geometry.dispose());
  }

  const overallBoundsMm = mergeBounds(components.map((c) => c.boundsMm));

  const snapshot: ComponentRegistrySnapshot = {
    configSignature: sig,
    overallBoundsMm,
    overallDimensionsMm: {
      widthMm: roundInt(config.dimensions.width * 10),
      heightMm: roundInt(config.dimensions.height * 10),
      depthMm: roundInt(config.dimensions.depth * 10),
      actualBoundingWidthMm: roundInt(overallBoundsMm.size.x),
      actualBoundingHeightMm: roundInt(overallBoundsMm.size.y),
      actualBoundingDepthMm: roundInt(overallBoundsMm.size.z),
    },
    components,
    cutouts: allCutouts,
    assemblyLimitations: [
      'Mechanical joinery (welds, bolts, rivets, brackets, drawer slides) is not represented in the 3D parametric model.',
      'Sheet-metal gauge, bend radius, K-factor, and bend deduction are not modeled; panel thicknesses represent solid geometric plate envelopes.',
      'Dimensional tolerances and raw stock sheet nesting waste are omitted unless explicitly entered in user notes.',
    ],
  };

  if (registryCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = registryCache.keys().next().value;
    if (oldestKey) registryCache.delete(oldestKey);
  }
  registryCache.set(sig, snapshot);

  return snapshot;
}
