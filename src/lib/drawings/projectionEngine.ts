import {
  BoundingBox2Mm,
  CadEntity,
  ComponentRegistrySnapshot,
  DrawingCalloutMarker,
  ManufacturingComponentRecord,
  ProjectedDrawingView,
  Vector2Mm,
  Vector3Mm,
} from '@/src/types/technicalDrawing';

type OrthographicKind = 'front' | 'side' | 'top';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function projectOrthoPoint(
  p: Vector3Mm,
  view: OrthographicKind,
  sideFacing: 'right' | 'left' = 'right'
): { u: number; v: number; depth: number } {
  switch (view) {
    case 'front':
      // Looking from +Z toward -Z: X right, Y up, Z closer
      return { u: p.x, v: p.y, depth: p.z };
    case 'side':
      // Third-angle Right Side (looking from +X): front (+Z) faces left (-z), back (-Z) faces right
      return sideFacing === 'right'
        ? { u: -p.z, v: p.y, depth: p.x }
        : { u: p.z, v: p.y, depth: -p.x };
    case 'top':
      // Looking from +Y down toward -Y: X right, front (+Z) at bottom (v = -z)
      return { u: p.x, v: -p.z, depth: p.y };
  }
}

// True axonometric isometric projection (yaw = -35.264deg? Standard CAD isometric: 45deg yaw, 35.264deg pitch)
const ISO_YAW = (38 * Math.PI) / 180;
const ISO_PITCH = Math.atan(1 / Math.sqrt(2)); // ~35.264 deg
const COS_Y = Math.cos(ISO_YAW);
const SIN_Y = Math.sin(ISO_YAW);
const COS_P = Math.cos(ISO_PITCH);
const SIN_P = Math.sin(ISO_PITCH);

export function projectIsoPoint(p: Vector3Mm): { u: number; v: number; depth: number } {
  // Rotate around Y first, then pitch around X
  const rx = p.x * COS_Y - p.z * SIN_Y;
  const rz = p.x * SIN_Y + p.z * COS_Y;
  const ry = p.y;

  const u = rx;
  const v = ry * COS_P - rz * SIN_P;
  const depth = ry * SIN_P + rz * COS_P;
  return { u, v, depth };
}

function addOffset(p: Vector3Mm, offset: Vector3Mm): Vector3Mm {
  return {
    x: p.x + offset.x,
    y: p.y + offset.y,
    z: p.z + offset.z,
  };
}

function computeEntitiesBounds(entities: CadEntity[]): BoundingBox2Mm {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const visitPt = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };

  for (const e of entities) {
    if (e.type === 'LINE') {
      visitPt(e.x1, e.y1);
      visitPt(e.x2, e.y2);
    } else if (e.type === 'POLYLINE') {
      for (const pt of e.points) visitPt(pt.x, pt.y);
    } else if (e.type === 'CIRCLE') {
      visitPt(e.cx - e.r, e.cy - e.r);
      visitPt(e.cx + e.r, e.cy + e.r);
    } else if (e.type === 'ARC') {
      visitPt(e.cx - e.r, e.cy - e.r);
      visitPt(e.cx + e.r, e.cy + e.r);
    }
  }

  if (!Number.isFinite(minX)) {
    return { minX: 0, minY: 0, maxX: 100, maxY: 100, width: 100, height: 100 };
  }

  return {
    minX: round2(minX),
    minY: round2(minY),
    maxX: round2(maxX),
    maxY: round2(maxY),
    width: round2(maxX - minX),
    height: round2(maxY - minY),
  };
}

function segKey(x1: number, y1: number, x2: number, y2: number): string {
  const ax = Math.round(x1 * 2) / 2;
  const ay = Math.round(y1 * 2) / 2;
  const bx = Math.round(x2 * 2) / 2;
  const by = Math.round(y2 * 2) / 2;
  if (ax < bx || (ax === bx && ay <= by)) {
    return `${ax},${ay}|${bx},${by}`;
  }
  return `${bx},${by}|${ax},${ay}`;
}

function getComponentDepthBias(comp: ManufacturingComponentRecord): string {
  if (comp.category === 'FRONT_DECORATIVE_PANEL') return '#F8FAFC';
  if (comp.category === 'COUNTERTOP') return '#F1F5F9';
  if (comp.category === 'SIDE_PANEL' || comp.category === 'SUPPORT_STRUCTURE') return '#F4F4F5';
  if (comp.category === 'LED_CHANNEL') return '#FEF3C7';
  if (comp.category === 'BRANDING_ELEMENT') return '#E0F2FE';
  return '#E2E8F0';
}

/**
 * Generates an exact orthographic projection (Front, Side, or Top) from the
 * component registry triangles and hard feature edges.
 */
export function buildOrthographicView(
  components: ManufacturingComponentRecord[],
  view: OrthographicKind,
  title: string,
  options: {
    showHiddenLines?: boolean;
    sideFacing?: 'right' | 'left';
  } = {}
): ProjectedDrawingView {
  const { showHiddenLines = false, sideFacing = 'right' } = options;
  const entities: CadEntity[] = [];

  interface ProjectedTri {
    pts: [Vector2Mm, Vector2Mm, Vector2Mm];
    depth: number;
    componentId: string;
    fillHex: string;
  }

  const tris: ProjectedTri[] = [];
  const edgeEntries: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    depth: number;
    componentId: string;
    category: ManufacturingComponentRecord['category'];
  }> = [];

  for (const comp of components) {
    // 1. Collect front-facing triangles for crisp white-fill occlusion (eliminates see-through clutter)
    for (const tri of comp.trianglesMm) {
      const pa = projectOrthoPoint(tri.a, view, sideFacing);
      const pb = projectOrthoPoint(tri.b, view, sideFacing);
      const pc = projectOrthoPoint(tri.c, view, sideFacing);
      // 2D signed area check (camera looks down -depth, outward normal has positive depth component)
      const nDepth = projectOrthoPoint(tri.normal, view, sideFacing).depth;
      if (nDepth <= -0.05) continue;
      tris.push({
        pts: [
          { x: round2(pa.u), y: round2(pa.v) },
          { x: round2(pb.u), y: round2(pb.v) },
          { x: round2(pc.u), y: round2(pc.v) },
        ],
        depth: (pa.depth + pb.depth + pc.depth) / 3,
        componentId: comp.id,
        fillHex: getComponentDepthBias(comp),
      });
    }

    // 2. Collect feature edges
    for (const seg of comp.featureEdgesMm) {
      const pa = projectOrthoPoint(seg.a, view, sideFacing);
      const pb = projectOrthoPoint(seg.b, view, sideFacing);
      if (Math.hypot(pb.u - pa.u, pb.v - pa.v) < 0.8) continue;
      edgeEntries.push({
        x1: round2(pa.u),
        y1: round2(pa.v),
        x2: round2(pb.u),
        y2: round2(pb.v),
        depth: (pa.depth + pb.depth) * 0.5,
        componentId: comp.id,
        category: comp.category,
      });
    }
  }

  // Compute component occlusion ranges for hidden-line detection
  const compRanges = components.map((c) => {
    const pMin = projectOrthoPoint(c.boundsMm.min, view, sideFacing);
    const pMax = projectOrthoPoint(c.boundsMm.max, view, sideFacing);
    return {
      id: c.id,
      minU: Math.min(pMin.u, pMax.u) + 3,
      maxU: Math.max(pMin.u, pMax.u) - 3,
      minV: Math.min(pMin.v, pMax.v) + 3,
      maxV: Math.max(pMin.v, pMax.v) - 3,
      maxDepth: Math.max(pMin.depth, pMax.depth),
    };
  });

  const isOccluded = (e: (typeof edgeEntries)[number]): boolean => {
    const midU = (e.x1 + e.x2) * 0.5;
    const midV = (e.y1 + e.y2) * 0.5;
    for (const r of compRanges) {
      if (r.id === e.componentId) continue;
      if (
        midU > r.minU &&
        midU < r.maxU &&
        midV > r.minV &&
        midV < r.maxV &&
        e.depth < r.maxDepth - 12
      ) {
        return true;
      }
    }
    return false;
  };

  // Deduplicate edges: keep frontmost instance of identical 2D segment
  const dedup = new Map<
    string,
    (typeof edgeEntries)[number] & { occluded: boolean }
  >();
  for (const e of edgeEntries) {
    const key = segKey(e.x1, e.y1, e.x2, e.y2);
    const occ = isOccluded(e);
    const prev = dedup.get(key);
    if (!prev || (!occ && prev.occluded) || (occ === prev.occluded && e.depth > prev.depth)) {
      dedup.set(key, { ...e, occluded: occ });
    }
  }

  // Emit optional subtle solid fills sorted back-to-front so geometry looks crisp when not hidden-line only
  tris.sort((a, b) => a.depth - b.depth);
  if (!showHiddenLines) {
    for (const t of tris) {
      entities.push({
        type: 'POLYLINE',
        layer: 'HATCH_FILL',
        points: t.pts,
        closed: true,
        strokeWidthMm: 0,
        fillHex: t.fillHex,
        fillOpacity: 0.72,
        componentId: t.componentId,
      });
    }
  }

  // Emit hidden lines first (if toggled), then crisp visible edges
  for (const e of dedup.values()) {
    if (e.occluded) {
      if (!showHiddenLines) continue;
      entities.push({
        type: 'LINE',
        layer: 'HIDDEN',
        x1: e.x1,
        y1: e.y1,
        x2: e.x2,
        y2: e.y2,
        strokeWidthMm: 0.18,
        dashed: true,
        colorHex: '#64748B',
        componentId: e.componentId,
      });
    }
  }

  for (const e of dedup.values()) {
    if (e.occluded) continue;
    const isSecondary =
      e.category === 'LED_CHANNEL' || e.category === 'DECORATIVE_TRIM';
    entities.push({
      type: 'LINE',
      layer: 'OUTLINE',
      x1: e.x1,
      y1: e.y1,
      x2: e.x2,
      y2: e.y2,
      strokeWidthMm: isSecondary ? 0.25 : 0.42,
      colorHex: e.category === 'LED_CHANNEL' ? '#B45309' : '#111315',
      componentId: e.componentId,
    });
  }

  // Add Top-View circular cable grommet cutouts + centerlines
  if (view === 'top') {
    for (const comp of components) {
      for (const cut of comp.cutouts) {
        if (cut.shape === 'circle' && cut.diameterMm) {
          const center = projectOrthoPoint(cut.centerMm, 'top');
          const rOuter = cut.diameterMm / 2;
          entities.push({
            type: 'CIRCLE',
            layer: 'OUTLINE',
            cx: round2(center.u),
            cy: round2(center.v),
            r: rOuter,
            strokeWidthMm: 0.35,
            colorHex: '#111315',
            componentId: comp.id,
          });
          if (cut.boreDiameterMm) {
            entities.push({
              type: 'CIRCLE',
              layer: 'OUTLINE',
              cx: round2(center.u),
              cy: round2(center.v),
              r: cut.boreDiameterMm / 2,
              strokeWidthMm: 0.25,
              colorHex: '#111315',
              componentId: comp.id,
            });
          }
          // Crosshair centerline
          entities.push(
            {
              type: 'LINE',
              layer: 'CENTERLINE',
              x1: round2(center.u - rOuter - 20),
              y1: round2(center.v),
              x2: round2(center.u + rOuter + 20),
              y2: round2(center.v),
              strokeWidthMm: 0.16,
              dashed: true,
              colorHex: '#0F766E',
            },
            {
              type: 'LINE',
              layer: 'CENTERLINE',
              x1: round2(center.u),
              y1: round2(center.v - rOuter - 20),
              x2: round2(center.u),
              y2: round2(center.v + rOuter + 20),
              strokeWidthMm: 0.16,
              dashed: true,
              colorHex: '#0F766E',
            }
          );
        }
      }
    }
  }

  // Vertical centerline in Front and Top views
  const bounds = computeEntitiesBounds(entities);
  if (view === 'front' || view === 'top') {
    const cx = (bounds.minX + bounds.maxX) * 0.5;
    entities.push({
      type: 'LINE',
      layer: 'CENTERLINE',
      x1: round2(cx),
      y1: round2(bounds.minY - 35),
      x2: round2(cx),
      y2: round2(bounds.maxY + 35),
      strokeWidthMm: 0.16,
      dashed: true,
      colorHex: '#0F766E',
    });
  }

  return {
    viewId: view,
    title,
    boundsMm: bounds,
    entities,
    dimensions: [],
    callouts: [],
  };
}

/**
 * Generates an axonometric isometric projection with painter's-algorithm depth sorting
 * or transparent wireframe presentation.
 */
export function buildIsometricView(
  components: ManufacturingComponentRecord[],
  title: string,
  options: {
    wireframe?: boolean;
    explodeSpacing?: number;
    hiddenIds?: Set<string>;
    includeCallouts?: boolean;
  } = {}
): ProjectedDrawingView {
  const {
    wireframe = false,
    explodeSpacing = 0,
    hiddenIds,
    includeCallouts = false,
  } = options;

  const entities: CadEntity[] = [];
  const callouts: DrawingCalloutMarker[] = [];

  interface IsoFace {
    pts: [Vector2Mm, Vector2Mm, Vector2Mm];
    depth: number;
    fillHex: string;
    componentId: string;
  }

  interface IsoEdge {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    depth: number;
    componentId: string;
    category: ManufacturingComponentRecord['category'];
  }

  const faces: IsoFace[] = [];
  const edges: IsoEdge[] = [];

  const activeComponents = components.filter((c) => !hiddenIds?.has(c.id));

  for (const comp of activeComponents) {
    const off: Vector3Mm = {
      x: comp.explodedOffsetMm.x * explodeSpacing,
      y: comp.explodedOffsetMm.y * explodeSpacing,
      z: comp.explodedOffsetMm.z * explodeSpacing,
    };

    if (explodeSpacing > 0.05 && (off.x !== 0 || off.y !== 0 || off.z !== 0)) {
      const originP = projectIsoPoint(comp.boundsMm.center);
      const explodedP = projectIsoPoint(addOffset(comp.boundsMm.center, off));
      entities.push({
        type: 'LINE',
        layer: 'CENTERLINE',
        x1: round2(originP.u),
        y1: round2(originP.v),
        x2: round2(explodedP.u),
        y2: round2(explodedP.v),
        strokeWidthMm: 0.2,
        dashed: true,
        colorHex: '#0284C7',
        componentId: comp.id,
      });
    }

    if (!wireframe) {
      for (const tri of comp.trianglesMm) {
        const va = projectIsoPoint(addOffset(tri.a, off));
        const vb = projectIsoPoint(addOffset(tri.b, off));
        const vc = projectIsoPoint(addOffset(tri.c, off));
        // Subtle engineering tone shading based on light direction
        const light =
          tri.normal.x * 0.42 + tri.normal.y * 0.75 + tri.normal.z * 0.51;
        const shade =
          light > 0.45 ? '#F8FAFC' : light > 0.05 ? '#E2E8F0' : '#CBD5E1';
        faces.push({
          pts: [
            { x: round2(va.u), y: round2(va.v) },
            { x: round2(vb.u), y: round2(vb.v) },
            { x: round2(vc.u), y: round2(vc.v) },
          ],
          depth: (va.depth + vb.depth + vc.depth) / 3,
          fillHex:
            comp.category === 'LED_CHANNEL' ? '#FEF3C7' : shade,
          componentId: comp.id,
        });
      }
    }

    for (const seg of comp.featureEdgesMm) {
      const pa = projectIsoPoint(addOffset(seg.a, off));
      const pb = projectIsoPoint(addOffset(seg.b, off));
      if (Math.hypot(pb.u - pa.u, pb.v - pa.v) < 0.8) continue;
      edges.push({
        x1: round2(pa.u),
        y1: round2(pa.v),
        x2: round2(pb.u),
        y2: round2(pb.v),
        depth: (pa.depth + pb.depth) * 0.5,
        componentId: comp.id,
        category: comp.category,
      });
    }
  }

  if (!wireframe) {
    // Painter's algorithm per-component / depth sorted
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) {
      entities.push({
        type: 'POLYLINE',
        layer: 'HATCH_FILL',
        points: f.pts,
        closed: true,
        strokeWidthMm: 0.08,
        strokeHex: f.fillHex,
        fillHex: f.fillHex,
        fillOpacity: 1,
        componentId: f.componentId,
      });
    }
  }

  // Deduplicate iso edges
  const seenEdges = new Map<string, IsoEdge>();
  for (const e of edges) {
    const k = `${e.componentId}:${segKey(e.x1, e.y1, e.x2, e.y2)}`;
    if (!seenEdges.has(k)) seenEdges.set(k, e);
  }
  const sortedEdges = [...seenEdges.values()].sort((a, b) => a.depth - b.depth);
  for (const e of sortedEdges) {
    entities.push({
      type: 'LINE',
      layer: 'OUTLINE',
      x1: e.x1,
      y1: e.y1,
      x2: e.x2,
      y2: e.y2,
      strokeWidthMm: wireframe ? 0.28 : 0.36,
      dashed: wireframe && e.depth < 0,
      colorHex: e.category === 'LED_CHANNEL' ? '#B45309' : '#111315',
      componentId: e.componentId,
    });
  }

  const bounds = computeEntitiesBounds(entities);

  if (includeCallouts && activeComponents.length > 0) {
    const cx = (bounds.minX + bounds.maxX) * 0.5;
    const cy = (bounds.minY + bounds.maxY) * 0.5;
    const placedBubbles: Vector2Mm[] = [];
    const minSpacing = Math.max(bounds.width, bounds.height) * 0.085;

    activeComponents.forEach((comp, idx) => {
      const off: Vector3Mm = {
        x: comp.explodedOffsetMm.x * explodeSpacing,
        y: comp.explodedOffsetMm.y * explodeSpacing,
        z: comp.explodedOffsetMm.z * explodeSpacing,
      };
      const anchor = projectIsoPoint(addOffset(comp.boundsMm.center, off));
      const dx = anchor.u - cx;
      const dy = anchor.v - cy;
      const mag = Math.hypot(dx, dy) || 1;
      const pushDist = Math.max(bounds.width, bounds.height) * 0.16;

      let bx = anchor.u + (dx / mag) * pushDist;
      let by = anchor.v + (dy / mag) * pushDist;

      // Avoid callout overlap
      for (let attempt = 0; attempt < 12; attempt++) {
        const collision = placedBubbles.some(
          (p) => Math.hypot(p.x - bx, p.y - by) < minSpacing
        );
        if (!collision) break;
        const angle = attempt * 0.55 + idx * 0.2;
        bx += Math.cos(angle) * minSpacing * 0.7;
        by += Math.sin(angle) * minSpacing * 0.7;
      }

      placedBubbles.push({ x: bx, y: by });
      callouts.push({
        number: comp.calloutNumber,
        partCode: comp.partCode,
        componentId: comp.id,
        anchorMm: { x: round2(anchor.u), y: round2(anchor.v) },
        bubbleMm: { x: round2(bx), y: round2(by) },
      });
    });
  }

  return {
    viewId: explodeSpacing > 0 ? 'exploded' : 'isometric',
    title,
    boundsMm: bounds,
    entities,
    dimensions: [],
    callouts,
  };
}

/**
 * Generates the True-Shape 2D polygonal layout view for an individual component
 * (particularly angled/polygonal front facade panels, side wings, and countertops).
 */
export function buildComponentTrueShapeView(
  comp: ManufacturingComponentRecord,
  title: string
): ProjectedDrawingView {
  const entities: CadEntity[] = [];
  const outline = comp.trueShapeOutlineMm;

  if (outline.length >= 3) {
    entities.push({
      type: 'POLYLINE',
      layer: 'HATCH_FILL',
      points: outline,
      closed: true,
      strokeWidthMm: 0.45,
      strokeHex: '#111315',
      fillHex: '#F8FAFC',
      fillOpacity: 1,
      componentId: comp.id,
    });

    // Edge lengths & internal angle labels
    for (const edge of comp.trueShapeEdges) {
      if (edge.lengthMm < 1) continue;
      const mx = (edge.startMm.x + edge.endMm.x) * 0.5;
      const my = (edge.startMm.y + edge.endMm.y) * 0.5;
      const dx = edge.endMm.x - edge.startMm.x;
      const dy = edge.endMm.y - edge.startMm.y;
      const len = Math.hypot(dx, dy) || 1;
      // Outward normal approximation for 2D polygon
      const nx = dy / len;
      const ny = -dx / len;
      const labelOffset = Math.max(24, Math.min(60, Math.max(comp.widthMm, comp.heightMm) * 0.06));
      entities.push({
        type: 'TEXT',
        layer: 'DIMENSION',
        x: round2(mx + nx * labelOffset),
        y: round2(my + ny * labelOffset),
        text: `${Math.round(edge.lengthMm)}`,
        fontSizeMm: 3,
        align: 'center',
        baseline: 'middle',
        colorHex: '#1D4ED8',
        componentId: comp.id,
      });

      // Internal angle text near corner
      const insetX = (mx - edge.startMm.x) * 0.22;
      const insetY = (my - edge.startMm.y) * 0.22;
      entities.push({
        type: 'TEXT',
        layer: 'ANNOTATION',
        x: round2(edge.startMm.x + insetX),
        y: round2(edge.startMm.y + insetY),
        text: `${edge.internalAngleDeg.toFixed(1)}°`,
        fontSizeMm: 2.4,
        align: 'center',
        baseline: 'middle',
        colorHex: '#0F766E',
        componentId: comp.id,
      });
    }
  }

  return {
    viewId: 'true-shape',
    title,
    boundsMm: computeEntitiesBounds(entities),
    entities,
    dimensions: [],
    callouts: [],
  };
}

export function buildAllMainViews(
  registry: ComponentRegistrySnapshot,
  options: {
    showHiddenLines: boolean;
    isometricWireframe: boolean;
  }
): {
  front: ProjectedDrawingView;
  side: ProjectedDrawingView;
  top: ProjectedDrawingView;
  isometric: ProjectedDrawingView;
} {
  return {
    front: buildOrthographicView(registry.components, 'front', 'FRONT VIEW', {
      showHiddenLines: options.showHiddenLines,
    }),
    side: buildOrthographicView(registry.components, 'side', 'RIGHT SIDE VIEW', {
      showHiddenLines: options.showHiddenLines,
      sideFacing: 'right',
    }),
    top: buildOrthographicView(registry.components, 'top', 'TOP VIEW', {
      showHiddenLines: options.showHiddenLines,
    }),
    isometric: buildIsometricView(registry.components, 'ISOMETRIC VIEW', {
      wireframe: options.isometricWireframe,
      explodeSpacing: 0,
    }),
  };
}
