import { resolveStructureStyle } from '@/src/lib/geometry/polygonGenerator';
import { FurnitureConfig } from '@/src/types/furniture';
import {
  CadDimensionEntity,
  ComponentRegistrySnapshot,
  ManualAnnotationItem,
  ManufacturingComponentRecord,
  ProjectedDrawingView,
} from '@/src/types/technicalDrawing';

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Computes automatic dimensions for Front, Side, and Top orthographic views
 * with strict lane stacking and priority-ordered collision avoidance.
 */
export function generateMainViewDimensions(
  config: FurnitureConfig,
  registry: ComponentRegistrySnapshot,
  views: {
    front: ProjectedDrawingView;
    side: ProjectedDrawingView;
    top: ProjectedDrawingView;
  },
  manualAnnotations: ManualAnnotationItem[]
): {
  front: CadDimensionEntity[];
  side: CadDimensionEntity[];
  top: CadDimensionEntity[];
} {
  const { dimensions, geometry, accessories } = config;
  const structureStyle = resolveStructureStyle(config);

  const nomW = dimensions.width * 10;
  const nomH = dimensions.height * 10;
  const nomD = dimensions.depth * 10;
  const baseH = dimensions.baseHeight * 10;
  const topT = dimensions.countertopThickness * 10;
  const overhang = dimensions.countertopOverhang * 10;
  const riserH = accessories.riserHeightCm * 10;
  const facadeTopY = nomH - topT;

  const frontB = views.front.boundsMm;
  const sideB = views.side.boundsMm;
  const topB = views.top.boundsMm;

  const maxSpan = Math.max(frontB.width, frontB.height, sideB.width, topB.height, 800);
  const laneStep = Math.max(95, Math.round(maxSpan * 0.085));

  // --------------------------------------------------------------------------
  // 1. FRONT VIEW DIMENSIONS
  // --------------------------------------------------------------------------
  const frontDims: CadDimensionEntity[] = [];

  // Bottom lanes: Lane 1 = Nominal Furniture Width, Lane 2 = Actual Bounding Width (if overhangs widen it)
  frontDims.push({
    type: 'DIMENSION',
    id: 'front-overall-width',
    layer: 'DIMENSION',
    kind: 'horizontal',
    priority: 1,
    x1: -nomW / 2,
    y1: frontB.minY,
    x2: nomW / 2,
    y2: frontB.minY,
    offsetMm: -laneStep * 1.15,
    valueMm: nomW,
  });

  if (Math.abs(frontB.width - nomW) > 12) {
    frontDims.push({
      type: 'DIMENSION',
      id: 'front-countertop-overall-width',
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 2,
      x1: frontB.minX,
      y1: frontB.minY,
      x2: frontB.maxX,
      y2: frontB.minY,
      offsetMm: -laneStep * 2.15,
      valueMm: Math.round(frontB.width),
      prefix: 'CT ',
    });
  }

  // Left lanes: Overall Height + Elevation markers
  frontDims.push({
    type: 'DIMENSION',
    id: 'front-overall-height',
    layer: 'DIMENSION',
    kind: 'vertical',
    priority: 1,
    x1: frontB.minX,
    y1: 0,
    x2: frontB.minX,
    y2: nomH,
    offsetMm: -laneStep * 2.1,
    valueMm: nomH,
  });

  if (accessories.transactionRiser && structureStyle === 'counter') {
    frontDims.push({
      type: 'DIMENSION',
      id: 'front-total-with-riser',
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 2,
      x1: frontB.minX,
      y1: 0,
      x2: frontB.minX,
      y2: Math.round(frontB.maxY),
      offsetMm: -laneStep * 3.1,
      valueMm: Math.round(frontB.maxY),
      prefix: 'MAX ',
    });
  }

  // Left inner lane: Structural vertical breakdown (Base + Facade + Countertop)
  if (structureStyle === 'counter') {
    frontDims.push(
      {
        type: 'DIMENSION',
        id: 'front-base-height',
        layer: 'DIMENSION',
        kind: 'vertical',
        priority: 2,
        x1: frontB.minX,
        y1: 0,
        x2: frontB.minX,
        y2: baseH,
        offsetMm: -laneStep * 1.05,
        valueMm: baseH,
      },
      {
        type: 'DIMENSION',
        id: 'front-facade-height',
        layer: 'DIMENSION',
        kind: 'vertical',
        priority: 2,
        x1: frontB.minX,
        y1: baseH,
        x2: frontB.minX,
        y2: facadeTopY,
        offsetMm: -laneStep * 1.05,
        valueMm: facadeTopY - baseH,
      },
      {
        type: 'DIMENSION',
        id: 'front-top-thickness',
        layer: 'DIMENSION',
        kind: 'vertical',
        priority: 2,
        x1: frontB.maxX,
        y1: facadeTopY,
        x2: frontB.maxX,
        y2: nomH,
        offsetMm: laneStep * 1.05,
        valueMm: topT,
        prefix: 'THK ',
      }
    );
  } else {
    frontDims.push({
      type: 'DIMENSION',
      id: 'front-top-thickness',
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 2,
      x1: frontB.maxX,
      y1: facadeTopY,
      x2: frontB.maxX,
      y2: nomH,
      offsetMm: laneStep * 1.05,
      valueMm: topT,
      prefix: 'THK ',
    });
  }

  // Right lane: Elevation markers (+0, +Base, +FacadeTop, +Top)
  frontDims.push(
    {
      type: 'DIMENSION',
      id: 'front-elev-0',
      layer: 'DIMENSION',
      kind: 'elevation',
      priority: 4,
      x1: frontB.maxX,
      y1: 0,
      x2: frontB.maxX + laneStep * 0.9,
      y2: 0,
      offsetMm: 0,
      valueMm: 0,
      prefix: 'EL +',
    },
    {
      type: 'DIMENSION',
      id: 'front-elev-top',
      layer: 'DIMENSION',
      kind: 'elevation',
      priority: 4,
      x1: frontB.maxX,
      y1: nomH,
      x2: frontB.maxX + laneStep * 0.9,
      y2: nomH,
      offsetMm: 0,
      valueMm: nomH,
      prefix: 'EL +',
    }
  );
  if (structureStyle === 'counter') {
    frontDims.push({
      type: 'DIMENSION',
      id: 'front-elev-base',
      layer: 'DIMENSION',
      kind: 'elevation',
      priority: 4,
      x1: frontB.maxX,
      y1: baseH,
      x2: frontB.maxX + laneStep * 0.9,
      y2: baseH,
      offsetMm: 0,
      valueMm: baseH,
      prefix: 'EL +',
    });
  }

  // Top lane: Individual front panel spans (if <= 6 panels, or bay summary)
  const frontPanels = registry.components.filter(
    (c) => c.category === 'FRONT_DECORATIVE_PANEL'
  );
  if (frontPanels.length > 0 && frontPanels.length <= 5) {
    frontPanels.forEach((fp, idx) => {
      // Avoid tiny overlapping boxes; space slightly
      if (fp.widthMm >= 140) {
        frontDims.push({
          type: 'DIMENSION',
          id: `front-panel-span-${idx}`,
          layer: 'DIMENSION',
          kind: 'horizontal',
          priority: 3,
          x1: fp.boundsMm.min.x,
          y1: frontB.maxY,
          x2: fp.boundsMm.max.x,
          y2: frontB.maxY,
          offsetMm: laneStep * (1.05 + (idx % 2) * 0.75),
          valueMm: fp.widthMm,
          prefix: `${fp.partCode} `,
          componentId: fp.id,
        });
      }
    });
  } else if (frontPanels.length > 5) {
    const first = frontPanels[0];
    frontDims.push({
      type: 'DIMENSION',
      id: 'front-panel-typical-span',
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 3,
      x1: first.boundsMm.min.x,
      y1: frontB.maxY,
      x2: first.boundsMm.max.x,
      y2: frontB.maxY,
      offsetMm: laneStep * 1.1,
      valueMm: first.widthMm,
      prefix: `${frontPanels.length}× TYP `,
      componentId: first.id,
    });
  }

  if (accessories.transactionRiser && structureStyle === 'counter') {
    frontDims.push({
      type: 'DIMENSION',
      id: 'front-riser-height',
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 3,
      x1: frontB.maxX,
      y1: nomH,
      x2: frontB.maxX,
      y2: nomH + riserH + 30,
      offsetMm: laneStep * 1.65,
      valueMm: riserH + 30,
      prefix: 'RISER ',
    });
  }

  // --------------------------------------------------------------------------
  // 2. SIDE VIEW DIMENSIONS (u = -z, v = y)
  // --------------------------------------------------------------------------
  const sideDims: CadDimensionEntity[] = [];

  // Overall nominal depth
  const nomFrontU = -nomD / 2;
  const nomBackU = nomD / 2;
  sideDims.push({
    type: 'DIMENSION',
    id: 'side-overall-depth',
    layer: 'DIMENSION',
    kind: 'horizontal',
    priority: 1,
    x1: nomFrontU,
    y1: sideB.minY,
    x2: nomBackU,
    y2: sideB.minY,
    offsetMm: -laneStep * 1.15,
    valueMm: nomD,
  });

  // Actual full depth (including faceted front protrusion / overhang / bag shelf)
  if (Math.abs(sideB.width - nomD) > 12) {
    sideDims.push({
      type: 'DIMENSION',
      id: 'side-actual-depth',
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 2,
      x1: sideB.minX,
      y1: sideB.minY,
      x2: sideB.maxX,
      y2: sideB.minY,
      offsetMm: -laneStep * 2.15,
      valueMm: Math.round(sideB.width),
      prefix: 'MAX ',
    });
  }

  // Right lane: Overall Height
  sideDims.push({
    type: 'DIMENSION',
    id: 'side-overall-height',
    layer: 'DIMENSION',
    kind: 'vertical',
    priority: 1,
    x1: sideB.maxX,
    y1: 0,
    x2: sideB.maxX,
    y2: nomH,
    offsetMm: laneStep * 1.15,
    valueMm: nomH,
  });

  // Top lane: Countertop overhang & total countertop depth
  const ctComp = registry.components.find((c) => c.id === 'countertop');
  if (ctComp) {
    const ctFrontU = -ctComp.boundsMm.max.z;
    const ctBackU = -ctComp.boundsMm.min.z;
    sideDims.push({
      type: 'DIMENSION',
      id: 'side-countertop-depth',
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 2,
      x1: ctFrontU,
      y1: sideB.maxY,
      x2: ctBackU,
      y2: sideB.maxY,
      offsetMm: laneStep * 1.1,
      valueMm: ctComp.depthMm,
      prefix: 'CT ',
      componentId: 'countertop',
    });

    if (overhang > 5) {
      const overhangFrontMm = Math.round(ctComp.boundsMm.max.z - nomD / 2);
      if (overhangFrontMm > 5) {
        sideDims.push({
          type: 'DIMENSION',
          id: 'side-countertop-overhang',
          layer: 'DIMENSION',
          kind: 'horizontal',
          priority: 2,
          x1: ctFrontU,
          y1: nomH,
          x2: nomFrontU,
          y2: nomH,
          offsetMm: laneStep * 2.1,
          valueMm: overhangFrontMm,
          prefix: 'OH ',
        });
      }
    }
  }

  // Front Rake Angle annotation in Side view when non-zero
  if (Math.abs(geometry.frontRakeDeg) > 0.5) {
    sideDims.push({
      type: 'DIMENSION',
      id: 'side-front-rake-angle',
      layer: 'DIMENSION',
      kind: 'angular',
      priority: 2,
      x1: sideB.minX,
      y1: baseH,
      x2: sideB.minX - Math.sin((geometry.frontRakeDeg * Math.PI) / 180) * 160,
      y2: facadeTopY,
      offsetMm: 0,
      valueMm: Math.abs(geometry.frontRakeDeg),
      angleDeg: Math.abs(geometry.frontRakeDeg),
      vertex: { x: sideB.minX, y: baseH },
      arcRadiusMm: Math.min(220, Math.max(110, (facadeTopY - baseH) * 0.28)),
      prefix: 'RAKE ',
    });
  }

  // Base depth in side view for counters
  const baseComp = registry.components.find((c) => c.id === 'base');
  if (baseComp && structureStyle === 'counter') {
    sideDims.push({
      type: 'DIMENSION',
      id: 'side-base-depth',
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 3,
      x1: -baseComp.boundsMm.max.z,
      y1: 0,
      x2: -baseComp.boundsMm.min.z,
      y2: 0,
      offsetMm: -laneStep * 3.1,
      valueMm: baseComp.depthMm,
      prefix: 'BASE ',
      componentId: 'base',
    });
  }

  // --------------------------------------------------------------------------
  // 3. TOP VIEW DIMENSIONS (u = x, v = -z)
  // --------------------------------------------------------------------------
  const topDims: CadDimensionEntity[] = [];

  topDims.push(
    {
      type: 'DIMENSION',
      id: 'top-overall-width',
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 1,
      x1: topB.minX,
      y1: topB.maxY,
      x2: topB.maxX,
      y2: topB.maxY,
      offsetMm: laneStep * 1.15,
      valueMm: Math.round(topB.width),
    },
    {
      type: 'DIMENSION',
      id: 'top-overall-depth',
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 1,
      x1: topB.maxX,
      y1: topB.minY,
      x2: topB.maxX,
      y2: topB.maxY,
      offsetMm: laneStep * 1.15,
      valueMm: Math.round(topB.height),
    }
  );

  // Side panel thickness callout in Top view
  const leftSide = registry.components.find((c) => c.id === 'side-left');
  if (leftSide && leftSide.thicknessMm) {
    topDims.push({
      type: 'DIMENSION',
      id: 'top-side-thickness',
      layer: 'DIMENSION',
      kind: 'leader',
      priority: 3,
      x1: leftSide.boundsMm.min.x + leftSide.widthMm * 0.5,
      y1: -leftSide.boundsMm.center.z,
      x2: topB.minX - laneStep * 0.9,
      y2: topB.maxY * 0.5,
      offsetMm: 0,
      valueMm: leftSide.thicknessMm,
      prefix: 'SIDE THK ',
      componentId: leftSide.id,
    });
  }

  // Cable grommet cutout diameter & offset in Top view
  for (const cut of registry.cutouts) {
    if (cut.shape === 'circle' && cut.diameterMm) {
      topDims.push({
        type: 'DIMENSION',
        id: `top-cutout-${cut.id}`,
        layer: 'DIMENSION',
        kind: 'diameter',
        priority: 3,
        x1: cut.centerMm.x,
        y1: -cut.centerMm.z,
        x2: cut.centerMm.x + laneStep * 1.1,
        y2: -cut.centerMm.z + laneStep * 0.85,
        offsetMm: 0,
        valueMm: cut.diameterMm,
        prefix: 'Ø',
        suffix: cut.boreDiameterMm ? ` (BORE Ø${cut.boreDiameterMm})` : '',
      });
    }
  }

  // Attach manual user annotations
  for (const m of manualAnnotations) {
    const measuredMm =
      m.kind === 'horizontal'
        ? round1(Math.abs(m.x2Mm - m.x1Mm))
        : m.kind === 'vertical'
        ? round1(Math.abs(m.y2Mm - m.y1Mm))
        : round1(Math.hypot(m.x2Mm - m.x1Mm, m.y2Mm - m.y1Mm));

    const ent: CadDimensionEntity = {
      type: 'DIMENSION',
      id: m.id,
      layer: 'ANNOTATION',
      kind: m.kind,
      priority: 2,
      x1: m.x1Mm,
      y1: m.y1Mm,
      x2: m.x2Mm,
      y2: m.y2Mm,
      offsetMm: m.offsetMm,
      valueMm: measuredMm,
      labelOverride: m.label.trim() || undefined,
      isManual: true,
    };
    if (m.viewId === 'front') frontDims.push(ent);
    else if (m.viewId === 'side') sideDims.push(ent);
    else if (m.viewId === 'top') topDims.push(ent);
  }

  return {
    front: frontDims,
    side: sideDims,
    top: topDims,
  };
}

/**
 * Generates automatic dimensions for a single selected component's Front, Side, and Top views.
 */
export function generateComponentViewDimensions(
  comp: ManufacturingComponentRecord,
  views: {
    front: ProjectedDrawingView;
    side: ProjectedDrawingView;
    top: ProjectedDrawingView;
  }
): {
  front: CadDimensionEntity[];
  side: CadDimensionEntity[];
  top: CadDimensionEntity[];
} {
  const span = Math.max(comp.widthMm, comp.heightMm, comp.depthMm, 200);
  const step = Math.max(48, Math.round(span * 0.14));

  const frontB = views.front.boundsMm;
  const sideB = views.side.boundsMm;
  const topB = views.top.boundsMm;

  const frontDims: CadDimensionEntity[] = [
    {
      type: 'DIMENSION',
      id: `${comp.id}-front-w`,
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 1,
      x1: frontB.minX,
      y1: frontB.minY,
      x2: frontB.maxX,
      y2: frontB.minY,
      offsetMm: -step,
      valueMm: Math.round(frontB.width),
      componentId: comp.id,
    },
    {
      type: 'DIMENSION',
      id: `${comp.id}-front-h`,
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 1,
      x1: frontB.minX,
      y1: frontB.minY,
      x2: frontB.minX,
      y2: frontB.maxY,
      offsetMm: -step,
      valueMm: Math.round(frontB.height),
      componentId: comp.id,
    },
  ];

  const sideDims: CadDimensionEntity[] = [
    {
      type: 'DIMENSION',
      id: `${comp.id}-side-d`,
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 1,
      x1: sideB.minX,
      y1: sideB.minY,
      x2: sideB.maxX,
      y2: sideB.minY,
      offsetMm: -step,
      valueMm: Math.round(sideB.width),
      componentId: comp.id,
    },
    {
      type: 'DIMENSION',
      id: `${comp.id}-side-h`,
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 1,
      x1: sideB.maxX,
      y1: sideB.minY,
      x2: sideB.maxX,
      y2: sideB.maxY,
      offsetMm: step,
      valueMm: Math.round(sideB.height),
      componentId: comp.id,
    },
  ];

  if (comp.thicknessKnown && comp.thicknessMm) {
    sideDims.push({
      type: 'DIMENSION',
      id: `${comp.id}-side-thk`,
      layer: 'DIMENSION',
      kind: 'leader',
      priority: 2,
      x1: (sideB.minX + sideB.maxX) * 0.5,
      y1: sideB.maxY,
      x2: sideB.maxX + step * 0.9,
      y2: sideB.maxY + step * 0.7,
      offsetMm: 0,
      valueMm: comp.thicknessMm,
      prefix: 'THK ',
      componentId: comp.id,
    });
  }

  const topDims: CadDimensionEntity[] = [
    {
      type: 'DIMENSION',
      id: `${comp.id}-top-w`,
      layer: 'DIMENSION',
      kind: 'horizontal',
      priority: 1,
      x1: topB.minX,
      y1: topB.maxY,
      x2: topB.maxX,
      y2: topB.maxY,
      offsetMm: step,
      valueMm: Math.round(topB.width),
      componentId: comp.id,
    },
    {
      type: 'DIMENSION',
      id: `${comp.id}-top-d`,
      layer: 'DIMENSION',
      kind: 'vertical',
      priority: 1,
      x1: topB.maxX,
      y1: topB.minY,
      x2: topB.maxX,
      y2: topB.maxY,
      offsetMm: step,
      valueMm: Math.round(topB.height),
      componentId: comp.id,
    },
  ];

  return {
    front: frontDims,
    side: sideDims,
    top: topDims,
  };
}
