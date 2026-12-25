import { useEffect } from 'react';
import { Configurator } from '@/src/components/configurator/Configurator';
import { PublicView } from '@/src/components/public/PublicView';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

export default function App() {
  const appMode = useConfiguratorStore((s) => s.appMode);
  const syncSystemTheme = useConfiguratorStore((s) => s.syncSystemTheme);
  const { language, isRtl } = useTranslation();

  // Keep <html lang> and <html dir> synchronized across both Public & Admin views
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language, isRtl]);

  // Listen for OS prefers-color-scheme changes when in System theme mode
  useEffect(() => {
    syncSystemTheme();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => syncSystemTheme();
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleChange);
      return () => media.removeEventListener('change', handleChange);
    }
    media.addListener(handleChange);
    return () => media.removeListener(handleChange);
  }, [syncSystemTheme]);

  return appMode === 'public' ? <PublicView /> : <Configurator />;
}
