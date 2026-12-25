import {
  EnvironmentConfig,
  InteriorStyleBundle,
  InteriorStyleId,
} from '@/src/types/environment';
import { ROOM_LIGHTING_PRESETS } from './roomMath';

export const INTERIOR_STYLE_BUNDLES: Record<InteriorStyleId, InteriorStyleBundle> = {
  minimalist: {
    id: 'minimalist',
    walls: {
      material: 'painted-drywall',
      color: '#F0F1EE',
      accentWallColor: '#E3E5E0',
      baseSkirtingColor: '#D8DAD6',
    },
    floor: {
      material: 'polished-concrete',
      color: '#D5D6D2',
      tileSizeCm: 100,
      roughness: 0.42,
    },
    ceiling: {
      style: 'false-ceiling',
      color: '#F5F6F3',
      accentColor: '#E5E7E3',
    },
    lightingPreset: 'natural-daylight',
  },
  modern: {
    id: 'modern',
    walls: {
      material: 'decorative-panels',
      color: '#E7E6E2',
      accentWallColor: '#3A3E44',
      baseSkirtingColor: '#2A2D32',
    },
    floor: {
      material: 'oak-flooring',
      color: '#B68F66',
      tileSizeCm: 90,
      roughness: 0.52,
    },
    ceiling: {
      style: 'recessed-lighting',
      color: '#EFEFEF',
      accentColor: '#30343A',
    },
    lightingPreset: 'neutral-office',
  },
  luxury: {
    id: 'luxury',
    walls: {
      material: 'marble-stone',
      color: '#EAE6DF',
      accentWallColor: '#27292D',
      baseSkirtingColor: '#B8955A',
    },
    floor: {
      material: 'marble-floor',
      color: '#EAE6DF',
      tileSizeCm: 120,
      roughness: 0.24,
    },
    ceiling: {
      style: 'false-ceiling',
      color: '#ECE9E2',
      accentColor: '#C5A267',
    },
    lightingPreset: 'warm-interior',
  },
  industrial: {
    id: 'industrial',
    walls: {
      material: 'exposed-brick',
      color: '#7E4D3E',
      accentWallColor: '#56595E',
      baseSkirtingColor: '#232629',
    },
    floor: {
      material: 'polished-concrete',
      color: '#6A6D70',
      tileSizeCm: 100,
      roughness: 0.56,
    },
    ceiling: {
      style: 'exposed-industrial',
      color: '#34383D',
      accentColor: '#22252A',
    },
    lightingPreset: 'mixed',
  },
  scandinavian: {
    id: 'scandinavian',
    walls: {
      material: 'painted-drywall',
      color: '#F5F3EE',
      accentWallColor: '#D6C6B2',
      baseSkirtingColor: '#E8E3DA',
    },
    floor: {
      material: 'natural-wood',
      color: '#D2B48C',
      tileSizeCm: 90,
      roughness: 0.54,
    },
    ceiling: {
      style: 'decorative-panels',
      color: '#F6F4EF',
      accentColor: '#C6A67D',
    },
    lightingPreset: 'natural-daylight',
  },
  contemporary: {
    id: 'contemporary',
    walls: {
      material: 'architectural-concrete',
      color: '#C7C8C5',
      accentWallColor: '#8B6848',
      baseSkirtingColor: '#36393E',
    },
    floor: {
      material: 'porcelain-tiles',
      color: '#D3D1CC',
      tileSizeCm: 100,
      roughness: 0.34,
    },
    ceiling: {
      style: 'recessed-lighting',
      color: '#ECECE9',
      accentColor: '#41454A',
    },
    lightingPreset: 'neutral-office',
  },
  classic: {
    id: 'classic',
    walls: {
      material: 'textured-wallpaper',
      color: '#E5DFD3',
      accentWallColor: '#594A3E',
      baseSkirtingColor: '#F3EFE7',
    },
    floor: {
      material: 'oak-flooring',
      color: '#8D6442',
      tileSizeCm: 80,
      roughness: 0.45,
    },
    ceiling: {
      style: 'false-ceiling',
      color: '#F3EFE6',
      accentColor: '#D4C7B2',
    },
    lightingPreset: 'warm-interior',
  },
  corporate: {
    id: 'corporate',
    walls: {
      material: 'wood-slats',
      color: '#DFDFE1',
      accentWallColor: '#7B583B',
      baseSkirtingColor: '#2B3036',
    },
    floor: {
      material: 'woven-carpet',
      color: '#464C55',
      tileSizeCm: 60,
      roughness: 0.88,
    },
    ceiling: {
      style: 'recessed-lighting',
      color: '#ECEEEF',
      accentColor: '#333840',
    },
    lightingPreset: 'neutral-office',
  },
  'boutique-retail': {
    id: 'boutique-retail',
    walls: {
      material: 'decorative-panels',
      color: '#EAE3DA',
      accentWallColor: '#C9B7A2',
      baseSkirtingColor: '#B8955A',
    },
    floor: {
      material: 'dark-stone',
      color: '#34373B',
      tileSizeCm: 90,
      roughness: 0.3,
    },
    ceiling: {
      style: 'track-lighting',
      color: '#26292E',
      accentColor: '#191B1F',
    },
    lightingPreset: 'mixed',
  },
};

export function applyInteriorStyleToEnvironment(
  env: EnvironmentConfig,
  styleId: InteriorStyleId
): EnvironmentConfig {
  const bundle = INTERIOR_STYLE_BUNDLES[styleId];
  const lightPreset = ROOM_LIGHTING_PRESETS[bundle.lightingPreset];
  return {
    ...env,
    style: styleId,
    walls: {
      ...env.walls,
      ...bundle.walls,
    },
    floor: {
      ...env.floor,
      ...bundle.floor,
    },
    ceiling: {
      ...env.ceiling,
      ...bundle.ceiling,
    },
    lighting: {
      ...env.lighting,
      preset: bundle.lightingPreset,
      ...lightPreset,
    },
  };
}
