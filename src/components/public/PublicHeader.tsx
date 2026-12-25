import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Menu } from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { AppLanguage, ThemeMode } from '@/src/types/configurator';
import { PresetCategoryFilter } from '@/src/types/furniture';
import {
  BrandFacetMark,
  DisplayOutlineIcon,
  InquiryArrowIcon,
  MoonOutlineIcon,
  StudioModeIcon,
  SunOutlineIcon,
  TourGuideIcon,
} from './LuxuryIcons';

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
  onStartTour: () => void;
}

export function PublicHeader({
  activeCategory,
  onSelectCategory,
  onStartTour,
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
    themeMode === 'light'
      ? SunOutlineIcon
      : themeMode === 'dark'
      ? MoonOutlineIcon
      : DisplayOutlineIcon;

  const THEME_OPTIONS: Array<{
    mode: ThemeMode;
    label: string;
    Icon: typeof SunOutlineIcon;
  }> = [
    { mode: 'light', label: t.header.themeLight, Icon: SunOutlineIcon },
    { mode: 'dark', label: t.header.themeDark, Icon: MoonOutlineIcon },
    { mode: 'system', label: t.header.themeSystem, Icon: DisplayOutlineIcon },
  ];

  return (
    <header className="absolute top-0 inset-x-0 h-16 bg-[var(--bg-glass)] backdrop-blur-md border-b border-[var(--border-glass)] px-4 md:px-7 flex items-center justify-between gap-4 lg:gap-8 z-40 transition-colors">
      {/* Zone 1: Bespoke Wordmark */}
      <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <BrandFacetMark className="w-6 h-6 text-[var(--accent)]" />
        <span className="font-display text-[15px] font-semibold tracking-[0.18em] text-[var(--text-primary)]">
          {t.brandName}
        </span>
      </div>

      {/* Zone 2: Minimal Editorial Category Navigation (Desktop) */}
      <nav
        data-tour="categories"
        aria-label={t.publicView.modelsTitle}
        className="hidden lg:flex items-center gap-7 h-full"
      >
        {CATEGORY_FILTERS.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`relative h-full flex items-center text-[13px] tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--text-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-normal'
              }`}
            >
              <span>{categoryLabels[cat]}</span>
              <span
                aria-hidden="true"
                className={`absolute bottom-0 inset-x-0 h-[1.5px] bg-[var(--accent)] transition-opacity duration-200 ${
                  active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Minimal Utility Icons + Editorial Primary CTA */}
      <div className="hidden md:flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onStartTour}
          title={t.publicView.tourButton}
          aria-label={t.publicView.tourButton}
          className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-card-hover)]/70 rounded-full transition-colors whitespace-nowrap shrink-0"
        >
          <TourGuideIcon className="w-[18px] h-[18px]" />
          <span className="hidden xl:inline">{t.publicView.tourButton}</span>
        </button>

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
          className="inline-flex items-center justify-center w-9 h-9 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]/70 rounded-full transition-colors shrink-0"
        >
          <ThemeIcon className="w-[18px] h-[18px]" />
        </button>

        <div ref={langRef} className="relative">
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            aria-label={t.header.language}
            aria-expanded={langMenuOpen}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]/70 rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.4} />
            <span>{currentLang.short}</span>
            <ChevronDown className="w-3 h-3 opacity-70" strokeWidth={1.5} />
          </button>

          {langMenuOpen && (
            <div className="absolute end-0 mt-2 w-44 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-xl shadow-2xl py-1.5 z-50">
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
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-xs text-start transition-colors ${
                      active
                        ? 'text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {active ? (
                        <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.6} />
                      ) : (
                        <span className="w-3.5" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono-tabular text-[10px] opacity-65">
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
          title={t.header.adminStudio}
          className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]/70 rounded-full transition-colors whitespace-nowrap shrink-0"
        >
          <StudioModeIcon className="w-4 h-4" />
          <span className="hidden xl:inline">{t.header.adminStudio}</span>
        </button>

        <span className="h-4 w-px bg-[var(--border-glass)] mx-1 shrink-0" />

        <button
          type="button"
          data-tour="quote-cta"
          onClick={() => setQuoteModalOpen(true)}
          className="group inline-flex items-center gap-2 h-9 px-4 text-xs font-semibold tracking-[0.02em] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] rounded-full transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t.header.requestQuote}</span>
          <InquiryArrowIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:ltr:translate-x-0.5 group-hover:rtl:-translate-x-0.5" />
        </button>
      </div>

      {/* Mobile Compact Header Actions */}
      <div className="flex md:hidden items-center gap-2 shrink-0">
        <button
          type="button"
          data-tour="quote-cta"
          onClick={() => setQuoteModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] rounded-full transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t.header.requestQuote}</span>
          <InquiryArrowIcon className="w-3.5 h-3.5" />
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={t.workspace.moreActions}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center w-9 h-9 text-[var(--text-primary)] border border-[var(--border-glass)] bg-[var(--bg-glass-strong)] rounded-full"
          >
            <Menu className="w-4 h-4" strokeWidth={1.5} />
          </button>

          {mobileMenuOpen && (
            <div className="absolute end-0 mt-2 w-60 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-xl shadow-2xl p-3 space-y-3 z-50">
              <div className="space-y-1.5">
                <span className="block px-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.header.theme}
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg border border-[var(--border-glass)] bg-[var(--bg-secondary)]/60">
                  {THEME_OPTIONS.map(({ mode, label, Icon }) => {
                    const active = themeMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setThemeMode(mode)}
                        className={`flex items-center justify-center gap-1 py-1.5 text-[11px] rounded-md ${
                          active
                            ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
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
                        className={`py-1.5 px-1.5 text-[11px] rounded-md border truncate ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                            : 'border-[var(--border-glass)] bg-[var(--bg-secondary)]/50 text-[var(--text-secondary)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-glass)] space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onStartTour();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg border border-[var(--border-glass)] bg-[var(--bg-secondary)]/60 text-[var(--text-primary)]"
                >
                  <TourGuideIcon className="w-4 h-4 text-[var(--accent)]" />
                  <span>{t.publicView.tourButton}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAppMode('admin');
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg border border-[var(--border-glass)] bg-[var(--bg-secondary)]/60 text-[var(--text-primary)]"
                >
                  <StudioModeIcon className="w-4 h-4 text-[var(--accent)]" />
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
