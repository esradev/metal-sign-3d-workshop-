import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  TRANSLATIONS,
  TranslationSchema,
  isRtlLanguage,
} from './translations';
import { AppLanguage } from '@/src/types/configurator';
import { MaterialSpec } from '@/src/types/furniture';

export function useTranslation() {
  const language = useConfiguratorStore((s) => s.language);
  const setLanguage = useConfiguratorStore((s) => s.setLanguage);
  const t: TranslationSchema = TRANSLATIONS[language] ?? TRANSLATIONS.en;
  const isRtl = isRtlLanguage(language);

  const format = (
    template: string,
    vars: Record<string, string | number>
  ): string => {
    return Object.entries(vars).reduce(
      (acc, [k, v]) => acc.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
      template
    );
  };

  const getMaterialName = (mat: MaterialSpec): string => {
    if (mat.id !== 'custom' && mat.id in t.materials) {
      return t.materials[mat.id as keyof typeof t.materials];
    }
    if (mat.id === 'custom' && mat.name === 'Custom Finish') {
      return t.propertiesSidebar.customFinish;
    }
    return mat.name;
  };

  const getPartLabel = (part: string): string => {
    if (part.startsWith('front-panel-')) {
      const idx = Number(part.replace('front-panel-', '')) + 1;
      return `${t.parts.frontFacetPrefix}${String(idx).padStart(2, '0')}`;
    }
    switch (part) {
      case 'countertop':
        return t.parts.countertopSlab;
      case 'side-left':
        return t.parts.leftWing;
      case 'side-right':
        return t.parts.rightWing;
      case 'base':
        return t.parts.basePlinth;
      case 'core':
        return t.parts.innerCarcass;
      default:
        return part;
    }
  };

  const getPresetCopy = (
    presetId: string,
    fallbackName: string,
    fallbackSubtitle: string
  ) => {
    return (
      t.presets[presetId] ?? {
        name: fallbackName,
        subtitle: fallbackSubtitle,
      }
    );
  };

  return {
    language,
    setLanguage: setLanguage as (lang: AppLanguage) => void,
    t,
    isRtl,
    format,
    getMaterialName,
    getPartLabel,
    getPresetCopy,
  };
}
