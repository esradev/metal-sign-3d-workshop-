import { MaterialSpec } from './furniture';

export type BrandingElementType = 'text' | 'image';

export type BrandingExecutionStyle =
  | 'flat-vinyl'
  | 'engraved'
  | 'raised-3d'
  | 'metallic-3d'
  | 'backlit'
  | 'stencil';

export type BrandingFontCategory =
  | 'modern-sans'
  | 'geometric-sans'
  | 'elegant-serif'
  | 'industrial'
  | 'minimal'
  | 'display'
  | 'custom';

export type BrandingFontWeight = 300 | 400 | 500 | 600 | 700;
export type BrandingFontStyle = 'normal' | 'italic';
export type BrandingTextAlign = 'left' | 'center' | 'right';
export type BrandingQuickAlign =
  | 'center'
  | 'top-center'
  | 'bottom-center'
  | 'left'
  | 'right';

export type BrandingSurfaceId =
  | `front-panel-${number}`
  | 'side-left'
  | 'side-right'
  | 'countertop'
  | 'core';

export type BrandingImageRenderMode = 'flat-texture' | 'decal-projection';

export interface BrandingBacklitConfig {
  color: string;
  intensity: number; // 0.3 to 3.0
  haloSpread: number; // 0.5 to 2.0
}

export interface BrandingElement {
  id: string;
  name: string;
  type: BrandingElementType;
  visible: boolean;

  // Text configuration
  text: string;
  fontId: string;
  fontCategory: BrandingFontCategory;
  fontWeight: BrandingFontWeight;
  fontStyle: BrandingFontStyle;
  textAlign: BrandingTextAlign;
  fontSizeCm: number;
  letterSpacing: number; // em units (-0.05 to 0.4)
  lineHeight: number; // multiplier (0.85 to 2.0)

  // Image configuration
  imageDataUrl?: string;
  imageFilename?: string;
  imageMimeType?: string;
  imageAspectRatio?: number;
  imageOpacity: number;
  imageRenderMode: BrandingImageRenderMode;
  imageSanitizedSvg?: string;

  // Surface attachment & local surface transform
  surfaceId: BrandingSurfaceId;
  position: {
    xCm: number;
    yCm: number;
    offsetMm: number;
  };
  rotationDeg: number; // rotation around surface normal
  scale: {
    widthScale: number;
    heightScale: number;
    uniform: boolean;
  };

  // Execution style & PBR material finish
  style: BrandingExecutionStyle;
  extrusionDepthMm: number;
  bevelMm: number;
  engravingContrast: 'darker' | 'lighter';
  material: MaterialSpec;
  backlit: BrandingBacklitConfig;
}

export interface CustomFontAsset {
  id: string;
  name: string;
  dataUrl: string;
}

export interface BrandingFontDefinition {
  id: string;
  label: string;
  cssFamily: string;
  category: Exclude<BrandingFontCategory, 'custom'>;
  weights: BrandingFontWeight[];
  hasItalic: boolean;
  supportsArabicScript?: boolean;
  license: string;
}
