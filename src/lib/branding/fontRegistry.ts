import opentype from 'opentype.js';
import type { Font as OpenTypeFont } from 'opentype.js';
import {
  BrandingFontDefinition,
  BrandingFontStyle,
  BrandingFontWeight,
  CustomFontAsset,
} from '@/src/types/branding';

// Local SIL OFL / Apache-2.0 bundled WOFF font assets (no external network dependency)
import inter300Normal from '@fontsource/inter/files/inter-latin-300-normal.woff?url';
import inter400Normal from '@fontsource/inter/files/inter-latin-400-normal.woff?url';
import inter500Normal from '@fontsource/inter/files/inter-latin-500-normal.woff?url';
import inter600Normal from '@fontsource/inter/files/inter-latin-600-normal.woff?url';
import inter700Normal from '@fontsource/inter/files/inter-latin-700-normal.woff?url';
import inter300Italic from '@fontsource/inter/files/inter-latin-300-italic.woff?url';
import inter400Italic from '@fontsource/inter/files/inter-latin-400-italic.woff?url';
import inter500Italic from '@fontsource/inter/files/inter-latin-500-italic.woff?url';
import inter600Italic from '@fontsource/inter/files/inter-latin-600-italic.woff?url';
import inter700Italic from '@fontsource/inter/files/inter-latin-700-italic.woff?url';

import montserrat300Normal from '@fontsource/montserrat/files/montserrat-latin-300-normal.woff?url';
import montserrat400Normal from '@fontsource/montserrat/files/montserrat-latin-400-normal.woff?url';
import montserrat500Normal from '@fontsource/montserrat/files/montserrat-latin-500-normal.woff?url';
import montserrat600Normal from '@fontsource/montserrat/files/montserrat-latin-600-normal.woff?url';
import montserrat700Normal from '@fontsource/montserrat/files/montserrat-latin-700-normal.woff?url';
import montserrat300Italic from '@fontsource/montserrat/files/montserrat-latin-300-italic.woff?url';
import montserrat400Italic from '@fontsource/montserrat/files/montserrat-latin-400-italic.woff?url';
import montserrat500Italic from '@fontsource/montserrat/files/montserrat-latin-500-italic.woff?url';
import montserrat600Italic from '@fontsource/montserrat/files/montserrat-latin-600-italic.woff?url';
import montserrat700Italic from '@fontsource/montserrat/files/montserrat-latin-700-italic.woff?url';

import poppins300Normal from '@fontsource/poppins/files/poppins-latin-300-normal.woff?url';
import poppins400Normal from '@fontsource/poppins/files/poppins-latin-400-normal.woff?url';
import poppins500Normal from '@fontsource/poppins/files/poppins-latin-500-normal.woff?url';
import poppins600Normal from '@fontsource/poppins/files/poppins-latin-600-normal.woff?url';
import poppins700Normal from '@fontsource/poppins/files/poppins-latin-700-normal.woff?url';
import poppins300Italic from '@fontsource/poppins/files/poppins-latin-300-italic.woff?url';
import poppins400Italic from '@fontsource/poppins/files/poppins-latin-400-italic.woff?url';
import poppins500Italic from '@fontsource/poppins/files/poppins-latin-500-italic.woff?url';
import poppins600Italic from '@fontsource/poppins/files/poppins-latin-600-italic.woff?url';
import poppins700Italic from '@fontsource/poppins/files/poppins-latin-700-italic.woff?url';

import roboto300Normal from '@fontsource/roboto/files/roboto-latin-300-normal.woff?url';
import roboto400Normal from '@fontsource/roboto/files/roboto-latin-400-normal.woff?url';
import roboto500Normal from '@fontsource/roboto/files/roboto-latin-500-normal.woff?url';
import roboto600Normal from '@fontsource/roboto/files/roboto-latin-600-normal.woff?url';
import roboto700Normal from '@fontsource/roboto/files/roboto-latin-700-normal.woff?url';
import roboto300Italic from '@fontsource/roboto/files/roboto-latin-300-italic.woff?url';
import roboto400Italic from '@fontsource/roboto/files/roboto-latin-400-italic.woff?url';
import roboto500Italic from '@fontsource/roboto/files/roboto-latin-500-italic.woff?url';
import roboto600Italic from '@fontsource/roboto/files/roboto-latin-600-italic.woff?url';
import roboto700Italic from '@fontsource/roboto/files/roboto-latin-700-italic.woff?url';

import oswald300Normal from '@fontsource/oswald/files/oswald-latin-300-normal.woff?url';
import oswald400Normal from '@fontsource/oswald/files/oswald-latin-400-normal.woff?url';
import oswald500Normal from '@fontsource/oswald/files/oswald-latin-500-normal.woff?url';
import oswald600Normal from '@fontsource/oswald/files/oswald-latin-600-normal.woff?url';
import oswald700Normal from '@fontsource/oswald/files/oswald-latin-700-normal.woff?url';

import playfair400Normal from '@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff?url';
import playfair500Normal from '@fontsource/playfair-display/files/playfair-display-latin-500-normal.woff?url';
import playfair600Normal from '@fontsource/playfair-display/files/playfair-display-latin-600-normal.woff?url';
import playfair700Normal from '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff?url';
import playfair400Italic from '@fontsource/playfair-display/files/playfair-display-latin-400-italic.woff?url';
import playfair500Italic from '@fontsource/playfair-display/files/playfair-display-latin-500-italic.woff?url';
import playfair600Italic from '@fontsource/playfair-display/files/playfair-display-latin-600-italic.woff?url';
import playfair700Italic from '@fontsource/playfair-display/files/playfair-display-latin-700-italic.woff?url';

import cormorant300Normal from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-300-normal.woff?url';
import cormorant400Normal from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff?url';
import cormorant500Normal from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff?url';
import cormorant600Normal from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff?url';
import cormorant700Normal from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff?url';
import cormorant300Italic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-300-italic.woff?url';
import cormorant400Italic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff?url';
import cormorant500Italic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff?url';
import cormorant600Italic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff?url';
import cormorant700Italic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-italic.woff?url';

import bebas400Normal from '@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff?url';

import vazir300Normal from '@fontsource/vazirmatn/files/vazirmatn-arabic-300-normal.woff?url';
import vazir400Normal from '@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff?url';
import vazir500Normal from '@fontsource/vazirmatn/files/vazirmatn-arabic-500-normal.woff?url';
import vazir600Normal from '@fontsource/vazirmatn/files/vazirmatn-arabic-600-normal.woff?url';
import vazir700Normal from '@fontsource/vazirmatn/files/vazirmatn-arabic-700-normal.woff?url';

export const BRANDING_FONTS: BrandingFontDefinition[] = [
  {
    id: 'montserrat',
    label: 'Montserrat',
    cssFamily: 'Branding-Montserrat',
    category: 'geometric-sans',
    weights: [300, 400, 500, 600, 700],
    hasItalic: true,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'poppins',
    label: 'Poppins',
    cssFamily: 'Branding-Poppins',
    category: 'geometric-sans',
    weights: [300, 400, 500, 600, 700],
    hasItalic: true,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'inter',
    label: 'Inter',
    cssFamily: 'Branding-Inter',
    category: 'modern-sans',
    weights: [300, 400, 500, 600, 700],
    hasItalic: true,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'roboto',
    label: 'Roboto',
    cssFamily: 'Branding-Roboto',
    category: 'modern-sans',
    weights: [300, 400, 500, 600, 700],
    hasItalic: true,
    license: 'Apache License 2.0',
  },
  {
    id: 'playfair-display',
    label: 'Playfair Display',
    cssFamily: 'Branding-Playfair',
    category: 'elegant-serif',
    weights: [400, 500, 600, 700],
    hasItalic: true,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'cormorant-garamond',
    label: 'Cormorant Garamond',
    cssFamily: 'Branding-Cormorant',
    category: 'elegant-serif',
    weights: [300, 400, 500, 600, 700],
    hasItalic: true,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'oswald',
    label: 'Oswald',
    cssFamily: 'Branding-Oswald',
    category: 'industrial',
    weights: [300, 400, 500, 600, 700],
    hasItalic: false,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'bebas-neue',
    label: 'Bebas Neue',
    cssFamily: 'Branding-Bebas',
    category: 'display',
    weights: [400],
    hasItalic: false,
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'vazirmatn',
    label: 'Vazirmatn (Minimal / RTL)',
    cssFamily: 'Branding-Vazirmatn',
    category: 'minimal',
    weights: [300, 400, 500, 600, 700],
    hasItalic: false,
    supportsArabicScript: true,
    license: 'SIL Open Font License 1.1',
  },
];

type FontVariantMap = Record<string, string>;

const FONT_URLS: Record<string, FontVariantMap> = {
  inter: {
    '300-normal': inter300Normal,
    '400-normal': inter400Normal,
    '500-normal': inter500Normal,
    '600-normal': inter600Normal,
    '700-normal': inter700Normal,
    '300-italic': inter300Italic,
    '400-italic': inter400Italic,
    '500-italic': inter500Italic,
    '600-italic': inter600Italic,
    '700-italic': inter700Italic,
  },
  montserrat: {
    '300-normal': montserrat300Normal,
    '400-normal': montserrat400Normal,
    '500-normal': montserrat500Normal,
    '600-normal': montserrat600Normal,
    '700-normal': montserrat700Normal,
    '300-italic': montserrat300Italic,
    '400-italic': montserrat400Italic,
    '500-italic': montserrat500Italic,
    '600-italic': montserrat600Italic,
    '700-italic': montserrat700Italic,
  },
  poppins: {
    '300-normal': poppins300Normal,
    '400-normal': poppins400Normal,
    '500-normal': poppins500Normal,
    '600-normal': poppins600Normal,
    '700-normal': poppins700Normal,
    '300-italic': poppins300Italic,
    '400-italic': poppins400Italic,
    '500-italic': poppins500Italic,
    '600-italic': poppins600Italic,
    '700-italic': poppins700Italic,
  },
  roboto: {
    '300-normal': roboto300Normal,
    '400-normal': roboto400Normal,
    '500-normal': roboto500Normal,
    '600-normal': roboto600Normal,
    '700-normal': roboto700Normal,
    '300-italic': roboto300Italic,
    '400-italic': roboto400Italic,
    '500-italic': roboto500Italic,
    '600-italic': roboto600Italic,
    '700-italic': roboto700Italic,
  },
  oswald: {
    '300-normal': oswald300Normal,
    '400-normal': oswald400Normal,
    '500-normal': oswald500Normal,
    '600-normal': oswald600Normal,
    '700-normal': oswald700Normal,
  },
  'playfair-display': {
    '400-normal': playfair400Normal,
    '500-normal': playfair500Normal,
    '600-normal': playfair600Normal,
    '700-normal': playfair700Normal,
    '400-italic': playfair400Italic,
    '500-italic': playfair500Italic,
    '600-italic': playfair600Italic,
    '700-italic': playfair700Italic,
  },
  'cormorant-garamond': {
    '300-normal': cormorant300Normal,
    '400-normal': cormorant400Normal,
    '500-normal': cormorant500Normal,
    '600-normal': cormorant600Normal,
    '700-normal': cormorant700Normal,
    '300-italic': cormorant300Italic,
    '400-italic': cormorant400Italic,
    '500-italic': cormorant500Italic,
    '600-italic': cormorant600Italic,
    '700-italic': cormorant700Italic,
  },
  'bebas-neue': {
    '400-normal': bebas400Normal,
  },
  vazirmatn: {
    '300-normal': vazir300Normal,
    '400-normal': vazir400Normal,
    '500-normal': vazir500Normal,
    '600-normal': vazir600Normal,
    '700-normal': vazir700Normal,
  },
};

export interface LoadedBrandingFont {
  key: string;
  cssFamily: string;
  weight: BrandingFontWeight;
  style: BrandingFontStyle;
  opentypeFont: OpenTypeFont;
  syntheticItalic: boolean;
}

const fontPromiseCache = new Map<string, Promise<LoadedBrandingFont>>();
const loadedFontCache = new Map<string, LoadedBrandingFont>();

export function hasArabicOrPersianScript(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

function resolveFontVariantUrl(
  fontId: string,
  weight: BrandingFontWeight,
  style: BrandingFontStyle
): {
  url: string;
  actualWeight: BrandingFontWeight;
  actualStyle: BrandingFontStyle;
  syntheticItalic: boolean;
} {
  const variants = FONT_URLS[fontId] ?? FONT_URLS.montserrat;
  const exactKey = `${weight}-${style}`;
  if (variants[exactKey]) {
    return { url: variants[exactKey], actualWeight: weight, actualStyle: style, syntheticItalic: false };
  }

  // Fallback to normal style if italic variant does not exist for this family
  const normalKey = `${weight}-normal`;
  if (variants[normalKey]) {
    return {
      url: variants[normalKey],
      actualWeight: weight,
      actualStyle: 'normal',
      syntheticItalic: style === 'italic',
    };
  }

  // Nearest weight fallback
  const fallbackWeights: BrandingFontWeight[] = [400, 600, 500, 700, 300];
  for (const w of fallbackWeights) {
    const k = `${w}-${style}`;
    if (variants[k]) {
      return { url: variants[k], actualWeight: w, actualStyle: style, syntheticItalic: false };
    }
    const kn = `${w}-normal`;
    if (variants[kn]) {
      return {
        url: variants[kn],
        actualWeight: w,
        actualStyle: 'normal',
        syntheticItalic: style === 'italic',
      };
    }
  }

  return {
    url: montserrat600Normal,
    actualWeight: 600,
    actualStyle: 'normal',
    syntheticItalic: false,
  };
}

export function getBrandingFontDefinition(fontId: string): BrandingFontDefinition | undefined {
  return BRANDING_FONTS.find((f) => f.id === fontId);
}

export function resolveCssFontFamily(
  fontId: string,
  customFonts: CustomFontAsset[] = []
): string {
  const custom = customFonts.find((f) => f.id === fontId);
  if (custom) return `Branding-Custom-${custom.id}`;
  const def = getBrandingFontDefinition(fontId);
  return def ? def.cssFamily : 'Branding-Montserrat';
}

export function getCachedLoadedFont(
  fontId: string,
  weight: BrandingFontWeight,
  style: BrandingFontStyle,
  text = '',
  customFonts: CustomFontAsset[] = []
): LoadedBrandingFont | null {
  const effectiveFontId =
    hasArabicOrPersianScript(text) && fontId !== 'vazirmatn' && !customFonts.some((f) => f.id === fontId)
      ? 'vazirmatn'
      : fontId;
  const key = `${effectiveFontId}-${weight}-${style}`;
  return loadedFontCache.get(key) ?? null;
}

export async function ensureBrandingFontLoaded(
  fontId: string,
  weight: BrandingFontWeight,
  style: BrandingFontStyle,
  text = '',
  customFonts: CustomFontAsset[] = []
): Promise<LoadedBrandingFont> {
  const custom = customFonts.find((f) => f.id === fontId);
  const effectiveFontId =
    !custom && hasArabicOrPersianScript(text) && fontId !== 'vazirmatn'
      ? 'vazirmatn'
      : fontId;
  const key = `${effectiveFontId}-${weight}-${style}`;

  const cached = loadedFontCache.get(key);
  if (cached) return cached;

  const existingPromise = fontPromiseCache.get(key);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    let url: string;
    let cssFamily: string;
    let actualWeight: BrandingFontWeight = weight;
    let actualStyle: BrandingFontStyle = style;
    let syntheticItalic = false;

    if (custom) {
      url = custom.dataUrl;
      cssFamily = `Branding-Custom-${custom.id}`;
    } else {
      const def = getBrandingFontDefinition(effectiveFontId) ?? BRANDING_FONTS[0];
      cssFamily = def.cssFamily;
      const resolved = resolveFontVariantUrl(def.id, weight, style);
      url = resolved.url;
      actualWeight = resolved.actualWeight;
      actualStyle = resolved.actualStyle;
      syntheticItalic = resolved.syntheticItalic;
    }

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch font asset: ${effectiveFontId}`);
    }
    const buffer = await res.arrayBuffer();
    const otFont = opentype.parse(buffer);

    // Register with browser FontFace API so Canvas2D and HTML previews use the exact asset
    if (typeof FontFace !== 'undefined' && typeof document !== 'undefined') {
      try {
        const face = new FontFace(cssFamily, buffer.slice(0), {
          weight: String(actualWeight),
          style: actualStyle,
        });
        await face.load();
        document.fonts.add(face);
      } catch {
        // Fallback to opentype path rendering even if FontFace fails in non-DOM envs
      }
    }

    const loaded: LoadedBrandingFont = {
      key,
      cssFamily,
      weight: actualWeight,
      style: actualStyle,
      opentypeFont: otFont,
      syntheticItalic,
    };
    loadedFontCache.set(key, loaded);
    return loaded;
  })();

  fontPromiseCache.set(key, promise);
  try {
    return await promise;
  } catch (err) {
    fontPromiseCache.delete(key);
    throw err;
  }
}

export async function parseCustomFontUpload(file: File): Promise<CustomFontAsset> {
  const MAX_FONT_BYTES = 4 * 1024 * 1024;
  if (file.size > MAX_FONT_BYTES) {
    throw new Error('Font file exceeds 4 MB limit.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!['ttf', 'otf', 'woff'].includes(ext)) {
    throw new Error('Please upload a .ttf, .otf, or .woff font file.');
  }

  const buffer = await file.arrayBuffer();
  // Validate font parses cleanly with opentype.js before accepting
  const parsed = opentype.parse(buffer);
  if (!parsed || !parsed.glyphs || parsed.glyphs.length === 0) {
    throw new Error('Could not parse font glyphs.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read font file.'));
    reader.readAsDataURL(file);
  });

  const cleanName = file.name.replace(/\.(ttf|otf|woff)$/i, '').slice(0, 32) || 'Custom Font';
  const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    id,
    name: cleanName,
    dataUrl,
  };
}
