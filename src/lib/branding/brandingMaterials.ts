import { MATERIAL_PRESETS, cloneMaterial } from '@/src/lib/materials/materialPresets';
import { MaterialSpec } from '@/src/types/furniture';

export type BrandingFinishPresetId =
  | 'matte-black'
  | 'matte-white'
  | 'brushed-silver'
  | 'polished-silver'
  | 'champagne-gold'
  | 'bronze'
  | 'copper'
  | 'gunmetal';

export interface BrandingFinishPreset {
  id: BrandingFinishPresetId;
  spec: MaterialSpec;
}

export const BRANDING_FINISH_PRESETS: BrandingFinishPreset[] = [
  {
    id: 'champagne-gold',
    spec: cloneMaterial(MATERIAL_PRESETS['brushed-gold']),
  },
  {
    id: 'brushed-silver',
    spec: cloneMaterial(MATERIAL_PRESETS['brushed-stainless']),
  },
  {
    id: 'polished-silver',
    spec: cloneMaterial(MATERIAL_PRESETS['polished-stainless']),
  },
  {
    id: 'bronze',
    spec: cloneMaterial(MATERIAL_PRESETS['bronze-metal']),
  },
  {
    id: 'copper',
    spec: cloneMaterial(MATERIAL_PRESETS['copper-metal']),
  },
  {
    id: 'gunmetal',
    spec: cloneMaterial(MATERIAL_PRESETS.gunmetal),
  },
  {
    id: 'matte-black',
    spec: cloneMaterial(MATERIAL_PRESETS['matte-black-metal']),
  },
  {
    id: 'matte-white',
    spec: cloneMaterial(MATERIAL_PRESETS['matte-white-metal']),
  },
];

export const BRANDING_COLOR_SWATCHES = [
  '#C5A46D', // Champagne Gold
  '#B9BEC1', // Brushed Silver
  '#D1D5D7', // Polished Steel
  '#8B6348', // Bronze
  '#B87350', // Copper
  '#454B50', // Gunmetal
  '#1E2022', // Matte Black
  '#F2F0EA', // Matte White
  '#26364A', // Deep Navy
  '#263D35', // Forest Green
];

export function getBrandingFinishById(id: BrandingFinishPresetId): MaterialSpec {
  const found = BRANDING_FINISH_PRESETS.find((f) => f.id === id);
  return cloneMaterial(found ? found.spec : MATERIAL_PRESETS['brushed-gold']);
}

export function isMetallicStyle(style: string): boolean {
  return style === 'metallic-3d' || style === 'raised-3d';
}

export function getStyleIsManufacturingReady(
  style: string,
  elementType: 'text' | 'image'
): { ready: boolean; kind: 'fabrication' | 'preview' } {
  if (style === 'raised-3d' || style === 'metallic-3d') {
    return {
      ready: elementType === 'text',
      kind: elementType === 'text' ? 'fabrication' : 'preview',
    };
  }
  if (style === 'flat-vinyl') {
    return { ready: true, kind: 'fabrication' };
  }
  return { ready: false, kind: 'preview' };
}
