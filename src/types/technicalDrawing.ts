import { MaterialPresetId } from './furniture';

export type DrawingUnit = 'mm' | 'cm' | 'm' | 'in';

export type PaperSize = 'A4' | 'A3' | 'A2' | 'A1';

export type PaperOrientation = 'landscape' | 'portrait';

export type DrawingViewTab =
  | 'orthographic'
  | 'component'
  | 'exploded'
  | 'bom'
  | 'documentation';

export type DrawingProjectionStandard = 'third-angle' | 'first-angle';

export type DimensionPriority = 1 | 2 | 3 | 4;

export type DrawingLayerId =
  | 'OUTLINE'
  | 'HIDDEN'
  | 'CENTERLINE'
  | 'DIMENSION'
  | 'ANNOTATION'
  | 'CALLOUT'
  | 'TITLE_BLOCK'
  | 'HATCH_FILL';

export type ManufacturingComponentCategory =
  | 'MAIN_STRUCTURAL_PANEL'
  | 'FRONT_DECORATIVE_PANEL'
  | 'SIDE_PANEL'
  | 'COUNTERTOP'
  | 'BASE_PANEL'
  | 'SUPPORT_STRUCTURE'
  | 'DRAWER'
  | 'SHELF'
  | 'DECORATIVE_TRIM'
  | 'LED_CHANNEL'
  | 'BRANDING_ELEMENT';

export interface Vector2Mm {
  x: number;
  y: number;
}

export interface Vector3Mm {
  x: number;
  y: number;
  z: number;
}

export interface BoundingBox3Mm {
  min: Vector3Mm;
  max: Vector3Mm;
  size: Vector3Mm;
  center: Vector3Mm;
}

export interface BoundingBox2Mm {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface PolygonalEdgeMetric {
  index: number;
  lengthMm: number;
  internalAngleDeg: number;
  startMm: Vector2Mm;
  endMm: Vector2Mm;
}

export interface CutoutFeature {
  id: string;
  name: string;
  shape: 'circle' | 'rectangle';
  centerMm: Vector3Mm;
  diameterMm?: number;
  boreDiameterMm?: number;
  widthMm?: number;
  heightMm?: number;
  surface: string;
}

export interface BendFeatureStatus {
  required: boolean;
  parametersAvailable: boolean;
  foldCount: number;
  geometricFoldAngleDeg: number | null;
  note: string;
}

export interface RawTriangle3Mm {
  a: Vector3Mm;
  b: Vector3Mm;
  c: Vector3Mm;
  normal: Vector3Mm;
}

export interface RawSegment3Mm {
  a: Vector3Mm;
  b: Vector3Mm;
}

export interface ManufacturingComponentRecord {
  id: string;
  partCode: string;
  calloutNumber: number;
  name: string;
  category: ManufacturingComponentCategory;
  geometrySource: string;
  generationParams: Record<string, string | number | boolean>;
  positionMm: Vector3Mm;
  rotationDeg: Vector3Mm;
  widthMm: number;
  heightMm: number;
  depthMm: number;
  thicknessMm: number | null;
  thicknessKnown: boolean;
  inclinationDeg: number | null;
  materialId: MaterialPresetId | 'led-emitter' | 'unknown';
  materialName: string;
  finish: string;
  quantity: number;
  areaM2: number | null;
  explodedOffsetMm: Vector3Mm;
  assemblyParentId: string | null;
  assemblyRelationshipNote: string;
  assemblyRelationshipKnown: boolean;
  cutouts: CutoutFeature[];
  bendInfo: BendFeatureStatus;
  trueShapeOutlineMm: Vector2Mm[];
  trueShapeEdges: PolygonalEdgeMetric[];
  manufacturingNotes: string;
  boundsMm: BoundingBox3Mm;
  /** Extracted world-space geometry triangles & hard edges in mm (non-reactive cache) */
  trianglesMm: RawTriangle3Mm[];
  featureEdgesMm: RawSegment3Mm[];
}

export interface ComponentRegistrySnapshot {
  configSignature: string;
  overallBoundsMm: BoundingBox3Mm;
  overallDimensionsMm: {
    widthMm: number;
    heightMm: number;
    depthMm: number;
    actualBoundingWidthMm: number;
    actualBoundingHeightMm: number;
    actualBoundingDepthMm: number;
  };
  components: ManufacturingComponentRecord[];
  cutouts: CutoutFeature[];
  assemblyLimitations: string[];
}

// ============================================================================
// Intermediate Format-Independent CAD Drawing Representation (PDF + Future DXF)
// ============================================================================

export interface CadLineEntity {
  type: 'LINE';
  layer: DrawingLayerId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  strokeWidthMm?: number;
  dashed?: boolean;
  colorHex?: string;
  componentId?: string;
}

export interface CadPolylineEntity {
  type: 'POLYLINE';
  layer: DrawingLayerId;
  points: Vector2Mm[];
  closed: boolean;
  strokeWidthMm?: number;
  dashed?: boolean;
  strokeHex?: string;
  fillHex?: string;
  fillOpacity?: number;
  componentId?: string;
}

export interface CadArcEntity {
  type: 'ARC';
  layer: DrawingLayerId;
  cx: number;
  cy: number;
  r: number;
  startAngleDeg: number;
  endAngleDeg: number;
  strokeWidthMm?: number;
  colorHex?: string;
  componentId?: string;
}

export interface CadCircleEntity {
  type: 'CIRCLE';
  layer: DrawingLayerId;
  cx: number;
  cy: number;
  r: number;
  strokeWidthMm?: number;
  fillHex?: string;
  colorHex?: string;
  componentId?: string;
}

export interface CadTextEntity {
  type: 'TEXT';
  layer: DrawingLayerId;
  x: number;
  y: number;
  text: string;
  fontSizeMm: number;
  align: 'left' | 'center' | 'right';
  baseline?: 'alphabetic' | 'middle' | 'hanging';
  rotationDeg?: number;
  colorHex?: string;
  bold?: boolean;
  componentId?: string;
}

export type CadDimensionKind =
  | 'horizontal'
  | 'vertical'
  | 'aligned'
  | 'angular'
  | 'elevation'
  | 'diameter'
  | 'leader';

export interface CadDimensionEntity {
  type: 'DIMENSION';
  id: string;
  layer: DrawingLayerId;
  kind: CadDimensionKind;
  priority: DimensionPriority;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Offset from measured feature line in model mm (positive = outward) */
  offsetMm: number;
  /** Raw model value in mm (or degrees for angular) */
  valueMm: number;
  angleDeg?: number;
  /** Optional prefix/suffix such as 'Ø', 'THK ', 'TYP' */
  prefix?: string;
  suffix?: string;
  labelOverride?: string;
  componentId?: string;
  isManual?: boolean;
  /** Optional anchor points for angular arc */
  vertex?: Vector2Mm;
  arcRadiusMm?: number;
}

export type CadEntity =
  | CadLineEntity
  | CadPolylineEntity
  | CadArcEntity
  | CadCircleEntity
  | CadTextEntity
  | CadDimensionEntity;

export interface DrawingCalloutMarker {
  number: number;
  partCode: string;
  componentId: string;
  anchorMm: Vector2Mm;
  bubbleMm: Vector2Mm;
}

export interface ProjectedDrawingView {
  viewId: 'front' | 'side' | 'top' | 'isometric' | 'exploded' | 'true-shape';
  title: string;
  boundsMm: BoundingBox2Mm;
  entities: CadEntity[];
  dimensions: CadDimensionEntity[];
  callouts: DrawingCalloutMarker[];
}

export interface ManualAnnotationItem {
  id: string;
  viewId: 'front' | 'side' | 'top';
  kind: 'horizontal' | 'vertical' | 'aligned' | 'leader';
  x1Mm: number;
  y1Mm: number;
  x2Mm: number;
  y2Mm: number;
  offsetMm: number;
  label: string;
}

export interface DrawingTitleBlockConfig {
  companyName: string;
  productName: string;
  drawingTitle: string;
  drawingNumber: string;
  revision: string;
  dateIso: string;
  drawnBy: string;
  projectionStandard: DrawingProjectionStandard;
  generalNotes: string;
}

export interface DrawingExportSectionFlags {
  includeMainSheet: boolean;
  includeComponentSheets: boolean;
  includeExplodedSheet: boolean;
  includeBomAndDocs: boolean;
}

export interface TechnicalDrawingSettings {
  unit: DrawingUnit;
  paperSize: PaperSize;
  orientation: PaperOrientation;
  scaleMode: 'auto' | 'manual';
  manualScaleDenom: number; // e.g. 20 for 1:20
  showDimensions: boolean;
  showHiddenLines: boolean;
  isometricWireframe: boolean;
  explodeSpacing: number; // 0.3 to 2.0
  hiddenExplodedIds: string[];
  selectedComponentId: string | null;
  activeTab: DrawingViewTab;
  bomGroupBy: 'none' | 'category' | 'material';
  titleBlock: DrawingTitleBlockConfig;
  manufacturingNotes: string;
  manualAnnotations: ManualAnnotationItem[];
  pdfSections: DrawingExportSectionFlags;
}

export interface BomLineItem {
  partId: string;
  partCode: string;
  calloutNumber: number;
  partName: string;
  category: ManufacturingComponentCategory;
  quantity: number;
  widthMm: number;
  heightMm: number;
  depthMm: number;
  thicknessMm: number | null;
  materialId: string;
  materialName: string;
  finish: string;
  areaM2: number | null;
  notes: string;
}

export interface ManufacturingDocumentationReport {
  overallSpecs: Array<{ label: string; valueMm: number | null; textValue?: string }>;
  materialSchedule: Array<{
    materialId: string;
    materialName: string;
    finish: string;
    componentCount: number;
    totalQuantity: number;
    totalAreaM2: number | null;
    thicknessesMm: number[];
  }>;
  thicknessSchedule: Array<{
    thicknessLabel: string;
    thicknessMm: number | null;
    partCodes: string[];
    totalParts: number;
    verified: boolean;
  }>;
  brandingSpecs: Array<{
    id: string;
    name: string;
    type: string;
    surfaceId: string;
    style: string;
    positionText: string;
    sizeText: string;
    extrusionDepthMm: number | null;
    materialName: string;
  }>;
  lightingSpecs: {
    enabled: boolean;
    position: string | null;
    colorHex: string | null;
    stripWidthMm: number | null;
    estimatedTotalLengthMm: number | null;
    electricalSpecsAvailable: boolean;
  };
  verifiedDataList: Array<{ key: string; value: string }>;
  userDefinedDataList: Array<{ key: string; value: string }>;
  unavailableDataList: Array<{ item: string; reason: string }>;
}

export interface PaperDimensionsMm {
  widthMm: number;
  heightMm: number;
}
