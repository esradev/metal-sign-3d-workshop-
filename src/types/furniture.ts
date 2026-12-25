import { BrandingElement, CustomFontAsset } from './branding';

export type ProductCategory =
  | 'reception-desk'
  | 'office-counter'
  | 'office-desk'
  | 'retail-counter'
  | 'polygonal-table'
  | 'custom';

export type PresetCategoryFilter = 'All' | 'Reception' | 'Retail' | 'Desk' | 'Table';

export type MaterialCategory =
  | 'metal'
  | 'painted-metal'
  | 'wood'
  | 'stone'
  | 'custom';

export type MaterialBrowserFilter =
  | 'all'
  | 'metal'
  | 'painted-metal'
  | 'wood'
  | 'stone'
  | 'custom';

export type MaterialPresetId =
  // Bare & architectural metals
  | 'matte-black-metal'
  | 'satin-black'
  | 'graphite-metal'
  | 'brushed-stainless'
  | 'polished-stainless'
  | 'brushed-gold'
  | 'bronze-metal'
  | 'copper-metal'
  | 'anodized-aluminum'
  | 'gunmetal'
  // Painted metals
  | 'matte-white-metal'
  | 'warm-ivory'
  | 'architectural-beige'
  | 'deep-forest-green'
  | 'deep-navy'
  | 'terracotta'
  // Woods
  | 'natural-wood'
  | 'dark-wood'
  | 'smoked-oak'
  | 'american-walnut'
  | 'natural-ash'
  | 'dark-wenge'
  // Stones & Glass
  | 'carrara-marble'
  | 'marble'
  | 'black-granite'
  | 'travertine'
  | 'concrete'
  | 'dark-engineered-stone'
  | 'tempered-glass'
  | 'custom';

export type TexturePattern =
  | 'none'
  | 'brushed-metal'
  | 'powder-coat'
  | 'wood-grain'
  | 'marble-vein'
  | 'granite-speckle'
  | 'travertine-pores'
  | 'concrete-mineral';

export interface MaterialSpec {
  id: MaterialPresetId;
  name: string;
  category?: MaterialCategory;
  color: string;
  metalness: number;
  roughness: number;
  reflectivity: number;
  clearcoat: number;
  clearcoatRoughness?: number;
  anisotropy: number;
  texture: TexturePattern;
  textureScale?: number; // 0.4 - 3.0
  textureIntensity?: number; // 0.0 - 2.0
  transparent?: boolean;
  opacity?: number;
}

export type SidePanelShape =
  | 'angular'
  | 'tapered'
  | 'vertical'
  | 'faceted'
  | 'open';

export type CountertopProfile =
  | 'chamfered'
  | 'straight'
  | 'polygonal'
  | 'hexagonal'
  | 'octagonal';

export type StructureStyle = 'counter' | 'desk-open' | 'table-pedestal';
export type FacadePattern = 'zigzag' | 'wave' | 'modular';
export type TableBaseStyle =
  | 'twin-prism'
  | 'central-prism'
  | 'hexa-column'
  | 'split-trestle'
  | 'folded-ribbon';
export type DeskLegStyle = 'blade' | 'truss' | 'cyber';

export type LEDPosition =
  | 'under-base'
  | 'under-counter'
  | 'panel-seams'
  | 'base-and-counter';

export type LEDColorPreset = 'warm-white' | 'neutral-white' | 'cool-white' | 'custom';

export interface PanelOverride {
  material?: MaterialSpec;
  depthOffsetCm?: number; // -8 to +12 cm individual facet extrusion offset
  angleOffsetDeg?: number; // -15 to +15 deg tilt perturbation
}

export type FurnitureComponentId =
  | 'countertop'
  | 'base'
  | 'side-left'
  | 'side-right'
  | 'core'
  | `front-panel-${number}`;

export interface FurnitureConfig {
  id: string;
  projectName: string;
  presetId: string;
  category: ProductCategory;

  // Dimensions (all in cm)
  dimensions: {
    width: number; // 50 - 420 cm
    height: number; // 35 - 125 cm
    depth: number; // 35 - 120 cm
    baseHeight: number; // 4 - 22 cm
    countertopThickness: number; // 2 - 10 cm
    countertopOverhang: number; // 0 - 18 cm
  };

  // Main & Front Panel Geometry
  geometry: {
    frontPanelCount: number; // 2 - 14
    panelAngleDeg: number; // 0 - 35 deg (pitch / rake of facets)
    panelDepthCm: number; // 3 - 26 cm (3D protrusion of folded facets)
    asymmetry: number; // 0 - 100 % (irregular architectural rhythm)
    foldComplexity: number; // 1 (single ridge) | 2 (double diamond crystal)
    frontRakeDeg: number; // -10 to +15 deg overall slant of front facade
    cornerBevelMm: number; // 0 - 16 mm
    sidePanelShape: SidePanelShape;
    sidePanelAngleDeg: number; // 0 - 25 deg
    countertopProfile: CountertopProfile;
    structureStyle?: StructureStyle;
    facadePattern?: FacadePattern;
    tableBaseStyle?: TableBaseStyle;
    deskLegStyle?: DeskLegStyle;
  };

  // Component Materials
  materials: {
    primaryFacade: MaterialSpec;
    accentFacade: MaterialSpec;
    accentPattern: 'none' | 'single-hero' | 'alternating' | 'asymmetric-cluster';
    accentIndex: number; // index for single-hero or cluster anchor
    countertop: MaterialSpec;
    sidePanels: MaterialSpec;
    base: MaterialSpec;
    core: MaterialSpec;
    panelOverrides: Record<number, PanelOverride>;
  };

  // LED Lighting
  led: {
    enabled: boolean;
    position: LEDPosition;
    colorPreset: LEDColorPreset;
    color: string;
    intensity: number; // 0.2 - 3.0
    stripWidthMm: number; // 8 - 40 mm
  };

  // Accessories
  accessories: {
    transactionRiser: boolean;
    riserHeightCm: number; // 8 - 22 cm
    cableGrommet: boolean;
    bagShelf: boolean;
    storagePedestal: boolean;
    displayVitrine?: boolean;
  };

  // Finishing Details
  finishing: {
    panelGapMm: number; // 1 - 12 mm reveal joint
    seamShadowTrim: boolean;
    levelingFeetVisible: boolean;
    edgeChamferPolish: boolean;
  };

  // Optional 3D Custom Logo & Branding Elements
  branding?: BrandingElement[];
  customFonts?: CustomFontAsset[];
}

export interface CalculatedMetrics {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  countertopWidthCm: number;
  countertopDepthCm: number;
  countertopThicknessCm: number;
  baseWidthCm: number;
  baseDepthCm: number;
  baseHeightCm: number;
  facadeHeightCm: number;
  frontPanelCount: number;
  avgPanelWidthCm: number;
  totalFacadeAreaM2: number;
  estimatedWeightKg: number;
  panelDetails: Array<{
    index: number;
    name: string;
    widthCm: number;
    heightCm: number;
    depthOffsetCm: number;
    areaM2: number;
    materialName: string;
    isAccent: boolean;
  }>;
}
