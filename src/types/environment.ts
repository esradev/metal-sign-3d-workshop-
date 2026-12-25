import { FurnitureConfig } from './furniture';

export type EnvironmentCategory = 'residential-office' | 'commercial-retail';

export type InteriorStyleId =
  | 'minimalist'
  | 'modern'
  | 'luxury'
  | 'industrial'
  | 'scandinavian'
  | 'contemporary'
  | 'classic'
  | 'corporate'
  | 'boutique-retail';

export type WallMaterialId =
  | 'painted-drywall'
  | 'architectural-concrete'
  | 'exposed-brick'
  | 'decorative-panels'
  | 'wood-slats'
  | 'marble-stone'
  | 'textured-wallpaper'
  | 'glass-partition-wall';

export type FloorMaterialId =
  | 'polished-concrete'
  | 'natural-wood'
  | 'oak-flooring'
  | 'marble-floor'
  | 'ceramic-tiles'
  | 'porcelain-tiles'
  | 'woven-carpet'
  | 'dark-stone';

export type CeilingStyleId =
  | 'standard'
  | 'false-ceiling'
  | 'exposed-industrial'
  | 'decorative-panels'
  | 'recessed-lighting'
  | 'track-lighting';

export type RoomLightingPreset =
  | 'natural-daylight'
  | 'warm-interior'
  | 'neutral-office'
  | 'cool-commercial'
  | 'evening'
  | 'mixed';

export type WallSide = 'back' | 'left' | 'right' | 'front';

export type OpeningType =
  | 'door'
  | 'window'
  | 'glass-partition'
  | 'storefront-glass';

export interface ArchitecturalOpening {
  id: string;
  type: OpeningType;
  wall: WallSide;
  /** Horizontal offset from wall center in mm */
  offsetMm: number;
  widthMm: number;
  heightMm: number;
  sillHeightMm: number;
  frameColor?: string;
}

export type InteriorObjectType =
  | 'office-chair'
  | 'sofa'
  | 'coffee-table'
  | 'shelf'
  | 'cabinet'
  | 'display-stand'
  | 'retail-shelving'
  | 'plant'
  | 'decor-object'
  | 'pendant-light'
  | 'floor-lamp'
  | 'wall-light'
  | 'rug'
  | 'reception-accessory';

export interface EnvironmentObjectInstance {
  id: string;
  type: InteriorObjectType;
  name: string;
  visible: boolean;
  xMm: number;
  zMm: number;
  rotationYDeg: number;
  scale: number;
  color?: string;
}

export interface RoomDimensionsConfig {
  widthMm: number;
  lengthMm: number;
  ceilingHeightMm: number;
  wallThicknessMm: number;
  floorWidthMm: number;
  floorLengthMm: number;
  syncFloorToRoom: boolean;
}

export interface RoomOpenWallsConfig {
  front: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  ceiling: boolean;
}

export interface RoomWallsConfig {
  material: WallMaterialId;
  color: string;
  accentWallColor: string;
  accentWall: WallSide;
  baseSkirtingColor: string;
}

export interface RoomFloorConfig {
  material: FloorMaterialId;
  color: string;
  tileSizeCm: number;
  roughness: number;
}

export interface RoomCeilingConfig {
  style: CeilingStyleId;
  color: string;
  accentColor: string;
}

export interface RoomLightingConfig {
  preset: RoomLightingPreset;
  intensity: number;
  colorTempK: number;
  sunIntensity: number;
  sunAzimuthDeg: number;
  sunElevationDeg: number;
  ambientIntensity: number;
  shadowSoftness: number;
  exposure: number;
  backgroundHex: string;
}

export interface FurnitureRoomPlacement {
  xMm: number;
  zMm: number;
  rotationYDeg: number;
  showFloorGrid: boolean;
  showRoomGuides: boolean;
}

export interface EnvironmentConfig {
  /** When false, renders the existing clean Studio Default background/floor */
  enabled: boolean;
  presetId: string;
  category: EnvironmentCategory;
  style: InteriorStyleId;
  dimensions: RoomDimensionsConfig;
  openWalls: RoomOpenWallsConfig;
  walls: RoomWallsConfig;
  floor: RoomFloorConfig;
  ceiling: RoomCeilingConfig;
  openings: ArchitecturalOpening[];
  lighting: RoomLightingConfig;
  furniturePlacement: FurnitureRoomPlacement;
  objects: EnvironmentObjectInstance[];
}

export interface EnvironmentPresetDefinition {
  id: string;
  category: EnvironmentCategory;
  config: EnvironmentConfig;
}

export interface RoomFitCheckResult {
  fits: boolean;
  overflowWidthMm: number;
  overflowLengthMm: number;
  overflowHeightMm: number;
  footprintWidthMm: number;
  footprintDepthMm: number;
  furnitureHeightMm: number;
  clearancesMm: {
    left: number;
    right: number;
    front: number;
    back: number;
  };
  /** Minimum clearance across all walls (negative means intersecting/overflowing) */
  minWallClearanceMm: number;
}

export interface InteriorStyleBundle {
  id: InteriorStyleId;
  walls: Partial<RoomWallsConfig>;
  floor: Partial<RoomFloorConfig>;
  ceiling: Partial<RoomCeilingConfig>;
  lightingPreset: RoomLightingPreset;
}

export type EnvironmentPanelSection =
  | 'presets'
  | 'dimensions'
  | 'architecture'
  | 'style'
  | 'surfaces'
  | 'lighting'
  | 'objects'
  | 'placement'
  | 'camera';

export interface SavedEnvironmentBundle {
  environment: EnvironmentConfig;
  furniture?: FurnitureConfig;
}
