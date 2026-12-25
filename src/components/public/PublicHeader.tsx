import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  FileText,
  Globe,
  Menu,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { AppLanguage, ThemeMode } from '@/src/types/configurator';
import { PresetCategoryFilter } from '@/src/types/furniture';

const LANGUAGES: Array<{
  code: AppLanguage;
  short: string;
  label: string;
  dir: 'LTR' | 'RTL';
}> = [
  { code: 'en', short: 'EN', label: 'English', dir: 'LTR' },
  { code: 'fa', short: 'فارسی', label: 'فارسی', dir: 'RTL' },
  { code: 'ar', short: 'العربية', label: 'العربية', dir: 'RTL' },
];

const CATEGORY_FILTERS: PresetCategoryFilter[] = [
  'All',
  'Reception',
  'Retail',
  'Desk',
  'Table',
];

interface PublicHeaderProps {
  activeCategory: PresetCategoryFilter;
  onSelectCategory: (cat: PresetCategoryFilter) => void;
}

export function PublicHeader({
  activeCategory,
  onSelectCategory,
}: PublicHeaderProps) {
  const themeMode = useConfiguratorStore((s) => s.themeMode);
  const setThemeMode = useConfiguratorStore((s) => s.setThemeMode);
  const setAppMode = useConfiguratorStore((s) => s.setAppMode);
  const setQuoteModalOpen = useConfiguratorStore((s) => s.setQuoteModalOpen);
  const { language, setLanguage, t } = useTranslation();

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen && !mobileMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (langMenuOpen && langRef.current && !langRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (mobileMenuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('touchstart', handleOutside);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('touchstart', handleOutside);
    };
  }, [langMenuOpen, mobileMenuOpen]);

  const categoryLabels: Record<PresetCategoryFilter, string> = {
    All: t.presetsPanel.all,
    Reception: t.presetsPanel.reception,
    Retail: t.presetsPanel.retail,
    Desk: t.presetsPanel.desk,
    Table: t.presetsPanel.table,
  };

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const idx = order.indexOf(themeMode);
    setThemeMode(order[(idx + 1) % order.length]);
  };

  const ThemeIcon =
    themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : Monitor;

  const THEME_OPTIONS: Array<{
    mode: ThemeMode;
    label: string;
    Icon: typeof Sun;
  }> = [
    { mode: 'light', label: t.header.themeLight, Icon: Sun },
    { mode: 'dark', label: t.header.themeDark, Icon: Moon },
    { mode: 'system', label: t.header.themeSystem, Icon: Monitor },
  ];

  return (
    <header className="h-14 shrink-0 bg-[var(--bg-sidebar)] border-b border-[var(--border-default)] px-4 md:px-6 flex items-center justify-between gap-4 lg:gap-8 z-40 transition-colors">
      {/* Zone 1: Single-line Brand Wordmark */}
      <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-[var(--accent)]"
        >
          <polygon
            points="3,17 9,5 15,14 21,6 21,19 3,19"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="miter"
            fill="currentColor"
            fillOpacity="0.14"
          />
        </svg>
        <span className="font-display text-base font-bold tracking-[0.06em] text-[var(--text-primary)]">
          {t.brandName}
        </span>
      </div>

      {/* Zone 2: Clean Category Navigation Links (Desktop) */}
      <nav
        aria-label={t.publicView.modelsTitle}
        className="hidden lg:flex items-center gap-6 h-full"
      >
        {CATEGORY_FILTERS.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`relative h-full flex items-center text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--text-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              <span>{categoryLabels[cat]}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 inset-x-0 h-[2px] bg-[var(--accent)]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Minimal Utility Controls + Single Primary CTA */}
      <div className="hidden md:flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={cycleTheme}
          title={`${t.header.theme}: ${
            themeMode === 'light'
              ? t.header.themeLight
              : themeMode === 'dark'
              ? t.header.themeDark
              : t.header.themeSystem
          }`}
          aria-label={t.header.theme}
          className="inline-flex items-center justify-center w-9 h-9 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-md transition-colors shrink-0"
        >
          <ThemeIcon className="w-4 h-4" />
        </button>

        <div ref={langRef} className="relative">
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            aria-label={t.header.language}
            aria-expanded={langMenuOpen}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{currentLang.short}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {langMenuOpen && (
            <div className="absolute end-0 mt-1.5 w-40 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-md shadow-xl py-1 z-50">
              {LANGUAGES.map((item) => {
                const active = item.code === language;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLanguage(item.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-start transition-colors ${
                      active
                        ? 'bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {active ? (
                        <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                      ) : (
                        <span className="w-3.5" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono-tabular text-[10px] text-[var(--text-secondary)]">
                      {item.dir}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAppMode('admin')}
          className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--border-strong)] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{t.header.adminStudio}</span>
        </button>

        <button
          type="button"
          onClick={() => setQuoteModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{t.header.requestQuote}</span>
        </button>
      </div>

      {/* Mobile Compact Actions */}
      <div className="flex md:hidden items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setQuoteModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{t.header.requestQuote}</span>
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={t.workspace.moreActions}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center w-9 h-9 text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] rounded-md"
          >
            <Menu className="w-4 h-4" />
          </button>

          {mobileMenuOpen && (
            <div className="absolute end-0 mt-1.5 w-60 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-md shadow-2xl p-2.5 space-y-2.5 z-50">
              <div className="space-y-1">
                <span className="block px-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.header.theme}
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)]">
                  {THEME_OPTIONS.map(({ mode, label, Icon }) => {
                    const active = themeMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setThemeMode(mode)}
                        className={`flex items-center justify-center gap-1 py-1.5 text-[11px] rounded-sm ${
                          active
                            ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block px-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.header.language}
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {LANGUAGES.map((item) => {
                    const active = item.code === language;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLanguage(item.code);
                          setMobileMenuOpen(false);
                        }}
                        className={`py-1.5 px-1.5 text-[11px] rounded border truncate ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-default)]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAppMode('admin');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{t.header.adminStudio}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
