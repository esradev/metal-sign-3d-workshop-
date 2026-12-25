import { buildComponentRegistrySnapshot } from './componentRegistry';
import {
  generateComponentViewDimensions,
  generateMainViewDimensions,
} from './dimensionEngine';
import {
  getOrientedPaperDimensionsMm,
  selectOptimalScaleDenom,
} from './drawingUnits';
import {
  buildAllMainViews,
  buildComponentTrueShapeView,
  buildIsometricView,
  buildOrthographicView,
} from './projectionEngine';
import { FurnitureConfig } from '@/src/types/furniture';
import {
  ComponentRegistrySnapshot,
  DrawingTitleBlockConfig,
  ManualAnnotationItem,
  ManufacturingComponentRecord,
  PaperOrientation,
  PaperSize,
  ProjectedDrawingView,
  TechnicalDrawingSettings,
} from '@/src/types/technicalDrawing';

export interface SheetViewPlacement {
  view: ProjectedDrawingView;
  /** Origin of model coordinates mapped onto paper in mm (Y increases upward in CAD, flipped in SVG/PDF renderer) */
  sheetOriginXMm: number;
  sheetOriginYMm: number;
  scale: number; // e.g., 1/20 = 0.05
  boxMm: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface MainDrawingBundle {
  registry: ComponentRegistrySnapshot;
  front: ProjectedDrawingView;
  side: ProjectedDrawingView;
  top: ProjectedDrawingView;
  isometric: ProjectedDrawingView;
  exploded: ProjectedDrawingView;
}

export interface SheetLayoutPlan {
  paperWidthMm: number;
  paperHeightMm: number;
  marginMm: number;
  titleBlockWidthMm: number;
  titleBlockHeightMm: number;
  scaleDenom: number;
  scaleLabel: string;
  placements: SheetViewPlacement[];
  titleBlock: DrawingTitleBlockConfig;
}

const bundleCache = new Map<string, MainDrawingBundle>();
const MAX_BUNDLE_CACHE = 12;

export function generateTechnicalDrawingBundle(
  config: FurnitureConfig,
  options: {
    showHiddenLines: boolean;
    isometricWireframe: boolean;
    explodeSpacing: number;
    hiddenExplodedIds: string[];
    manualAnnotations: ManualAnnotationItem[];
  }
): MainDrawingBundle {
  const registry = buildComponentRegistrySnapshot(config);
  const cacheKey = JSON.stringify({
    sig: registry.configSignature,
    showHiddenLines: options.showHiddenLines,
    isometricWireframe: options.isometricWireframe,
    explodeSpacing: options.explodeSpacing,
    hiddenExplodedIds: options.hiddenExplodedIds,
    manualAnnotations: options.manualAnnotations,
  });

  const cached = bundleCache.get(cacheKey);
  if (cached) return cached;

  const mainViews = buildAllMainViews(registry, {
    showHiddenLines: options.showHiddenLines,
    isometricWireframe: options.isometricWireframe,
  });

  const dims = generateMainViewDimensions(
    config,
    registry,
    {
      front: mainViews.front,
      side: mainViews.side,
      top: mainViews.top,
    },
    options.manualAnnotations
  );

  mainViews.front.dimensions = dims.front;
  mainViews.side.dimensions = dims.side;
  mainViews.top.dimensions = dims.top;

  const exploded = buildIsometricView(
    registry.components,
    'EXPLODED ASSEMBLY VIEW',
    {
      wireframe: options.isometricWireframe,
      explodeSpacing: options.explodeSpacing,
      hiddenIds: new Set(options.hiddenExplodedIds),
      includeCallouts: true,
    }
  );

  const bundle: MainDrawingBundle = {
    registry,
    front: mainViews.front,
    side: mainViews.side,
    top: mainViews.top,
    isometric: mainViews.isometric,
    exploded,
  };

  if (bundleCache.size >= MAX_BUNDLE_CACHE) {
    const oldest = bundleCache.keys().next().value;
    if (oldest) bundleCache.delete(oldest);
  }
  bundleCache.set(cacheKey, bundle);

  return bundle;
}

export function buildSingleComponentViews(
  component: ManufacturingComponentRecord,
  showHiddenLines: boolean
): {
  front: ProjectedDrawingView;
  side: ProjectedDrawingView;
  top: ProjectedDrawingView;
  trueShape: ProjectedDrawingView | null;
} {
  const front = buildOrthographicView([component], 'front', 'COMPONENT FRONT', {
    showHiddenLines,
  });
  const side = buildOrthographicView([component], 'side', 'COMPONENT SIDE', {
    showHiddenLines,
    sideFacing: 'right',
  });
  const top = buildOrthographicView([component], 'top', 'COMPONENT TOP', {
    showHiddenLines,
  });
  const dims = generateComponentViewDimensions(component, { front, side, top });
  front.dimensions = dims.front;
  side.dimensions = dims.side;
  top.dimensions = dims.top;

  const isPolygonalOrAngled =
    component.category === 'FRONT_DECORATIVE_PANEL' ||
    component.category === 'SIDE_PANEL' ||
    component.category === 'COUNTERTOP' ||
    (component.inclinationDeg !== null && component.inclinationDeg > 0.5);

  const trueShape = isPolygonalOrAngled
    ? buildComponentTrueShapeView(component, 'TRUE-SHAPE FACE PROFILE & ANGLES')
    : null;

  return { front, side, top, trueShape };
}

/**
 * Computes aligned engineering sheet placement for Page 1 (Front, Side, Top, Isometric)
 * respecting Third-Angle / First-Angle orthographic projection standards and automatic scale selection.
 */
export function computeMainSheetLayout(
  bundle: MainDrawingBundle,
  settings: TechnicalDrawingSettings
): SheetLayoutPlan {
  const paper = getOrientedPaperDimensionsMm(
    settings.paperSize,
    settings.orientation
  );
  const marginMm = settings.paperSize === 'A4' ? 10 : 12;
  const titleBlockWidthMm = settings.paperSize === 'A4' ? 120 : 148;
  const titleBlockHeightMm = settings.paperSize === 'A4' ? 32 : 38;

  const innerW = paper.widthMm - marginMm * 2;
  const innerH = paper.heightMm - marginMm * 2;

  const fW = bundle.front.boundsMm.width;
  const fH = bundle.front.boundsMm.height;
  const sW = bundle.side.boundsMm.width;
  const tH = bundle.top.boundsMm.height;
  const isoW = bundle.isometric.boundsMm.width;
  const isoH = bundle.isometric.boundsMm.height;

  // Dimension + label margin reserve in model space
  const dimPadModel = Math.max(fW, fH, sW, tH, 600) * 0.42;

  // Combined model span across left column (Front + Top) and right column (Side + Iso)
  const totalModelW = Math.max(fW + sW + dimPadModel * 2.2, fW + isoW * 0.85 + dimPadModel * 2);
  const totalModelH = Math.max(fH + tH + dimPadModel * 2.2, fH + isoH * 0.8 + dimPadModel * 1.6);

  const usableH = innerH - titleBlockHeightMm - 6;
  const scaleDenom =
    settings.scaleMode === 'auto'
      ? selectOptimalScaleDenom(totalModelW, totalModelH, innerW * 0.94, usableH * 0.94)
      : Math.max(1, settings.manualScaleDenom);

  const scale = 1 / scaleDenom;

  const frontBoxW = (fW + dimPadModel * 1.15) * scale;
  const frontBoxH = (fH + dimPadModel * 1.15) * scale;
  const topBoxH = (tH + dimPadModel * 1.1) * scale;
  const sideBoxW = (sW + dimPadModel * 1.15) * scale;

  const leftColX = marginMm + 8;
  const rightColX = Math.max(leftColX + frontBoxW + 8, paper.widthMm - marginMm - sideBoxW - 6);

  const thirdAngle = settings.titleBlock.projectionStandard === 'third-angle';

  // CAD sheet coordinate system: Y = 0 at TOP of paper, increasing downward (matches SVG & jsPDF!)
  // Inside a view placement, sheetY = viewCenterY - modelY * scale
  const frontZoneTop = thirdAngle
    ? marginMm + topBoxH + 10
    : marginMm + 8;
  const frontZoneBottom = frontZoneTop + frontBoxH;

  const topZoneTop = thirdAngle
    ? marginMm + 8
    : frontZoneBottom + 8;

  const mapView = (
    view: ProjectedDrawingView,
    boxX: number,
    boxY: number,
    boxW: number,
    boxH: number,
    viewScale: number
  ): SheetViewPlacement => {
    const midModelX = (view.boundsMm.minX + view.boundsMm.maxX) * 0.5;
    const midModelY = (view.boundsMm.minY + view.boundsMm.maxY) * 0.5;
    const sheetCenterX = boxX + boxW * 0.5;
    const sheetCenterY = boxY + boxH * 0.5;
    return {
      view,
      sheetOriginXMm: sheetCenterX - midModelX * viewScale,
      sheetOriginYMm: sheetCenterY + midModelY * viewScale,
      scale: viewScale,
      boxMm: { x: boxX, y: boxY, width: boxW, height: boxH },
    };
  };

  // Front & Top share X alignment; Front & Side share Y alignment!
  const frontMidModelX = (bundle.front.boundsMm.minX + bundle.front.boundsMm.maxX) * 0.5;
  const topMidModelX = (bundle.top.boundsMm.minX + bundle.top.boundsMm.maxX) * 0.5;
  const sharedFrontCenterX = leftColX + frontBoxW * 0.5;

  const frontMidModelY = (bundle.front.boundsMm.minY + bundle.front.boundsMm.maxY) * 0.5;
  const sideMidModelY = (bundle.side.boundsMm.minY + bundle.side.boundsMm.maxY) * 0.5;
  const sharedFrontCenterY = frontZoneTop + frontBoxH * 0.5;

  const frontPlacement = mapView(
    bundle.front,
    leftColX,
    frontZoneTop,
    frontBoxW,
    frontBoxH,
    scale
  );

  // Align Top view horizontally with Front view
  const topPlacement: SheetViewPlacement = {
    view: bundle.top,
    sheetOriginXMm: sharedFrontCenterX - frontMidModelX * scale + (frontMidModelX - topMidModelX) * scale,
    sheetOriginYMm: topZoneTop + topBoxH * 0.5 + ((bundle.top.boundsMm.minY + bundle.top.boundsMm.maxY) * 0.5) * scale,
    scale,
    boxMm: { x: leftColX, y: topZoneTop, width: frontBoxW, height: topBoxH },
  };

  // Align Side view vertically with Front view
  const sidePlacement: SheetViewPlacement = {
    view: bundle.side,
    sheetOriginXMm: rightColX + sideBoxW * 0.5 - ((bundle.side.boundsMm.minX + bundle.side.boundsMm.maxX) * 0.5) * scale,
    sheetOriginYMm: sharedFrontCenterY + sideMidModelY * scale + (frontMidModelY - sideMidModelY) * scale,
    scale,
    boxMm: { x: rightColX, y: frontZoneTop, width: sideBoxW, height: frontBoxH },
  };

  // Place Isometric view in the complementary upper-right (or lower-right if first-angle) quadrant
  const isoZoneX = rightColX;
  const isoZoneY = thirdAngle ? marginMm + 8 : frontZoneBottom + 8;
  const isoZoneW = Math.max(40, paper.widthMm - marginMm - rightColX - 4);
  const isoZoneH = Math.max(36, topBoxH);
  const isoScale = Math.min(
    scale * 0.92,
    (isoZoneW * 0.8) / Math.max(100, isoW),
    (isoZoneH * 0.78) / Math.max(100, isoH)
  );
  const isoPlacement = mapView(
    bundle.isometric,
    isoZoneX,
    isoZoneY,
    isoZoneW,
    isoZoneH,
    isoScale
  );

  return {
    paperWidthMm: paper.widthMm,
    paperHeightMm: paper.heightMm,
    marginMm,
    titleBlockWidthMm,
    titleBlockHeightMm,
    scaleDenom,
    scaleLabel: `1:${scaleDenom}`,
    placements: [frontPlacement, topPlacement, sidePlacement, isoPlacement],
    titleBlock: settings.titleBlock,
  };
}

export function createDefaultDrawingTitleBlock(
  projectName: string
): DrawingTitleBlockConfig {
  const today = new Date().toISOString().slice(0, 10);
  return {
    companyName: 'Metal Sign Architectural Studio',
    productName: projectName,
    drawingTitle: 'General Arrangement & Manufacturing Documentation',
    drawingNumber: 'MS-TD-001',
    revision: 'A',
    dateIso: today,
    drawnBy: 'Engineering Desk',
    projectionStandard: 'third-angle',
    generalNotes:
      '1. All linear dimensions verified against 3D parametric geometry. 2. Unspecified tolerances, welds, and fasteners are not defined in model.',
  };
}

export function createDefaultTechnicalDrawingSettings(
  projectName: string
): TechnicalDrawingSettings {
  return {
    unit: 'mm',
    paperSize: 'A3',
    orientation: 'landscape',
    scaleMode: 'auto',
    manualScaleDenom: 20,
    showDimensions: true,
    showHiddenLines: false,
    isometricWireframe: false,
    explodeSpacing: 1.0,
    hiddenExplodedIds: [],
    selectedComponentId: null,
    activeTab: 'orthographic',
    bomGroupBy: 'none',
    titleBlock: createDefaultDrawingTitleBlock(projectName),
    manufacturingNotes: '',
    manualAnnotations: [],
    pdfSections: {
      includeMainSheet: true,
      includeComponentSheets: true,
      includeExplodedSheet: true,
      includeBomAndDocs: true,
    },
  };
}

export function computePaperPixels(
  paperSize: PaperSize,
  orientation: PaperOrientation
): { widthMm: number; heightMm: number } {
  return getOrientedPaperDimensionsMm(paperSize, orientation);
}
