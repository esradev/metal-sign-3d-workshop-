import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Box,
  Check,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Globe,
  Monitor,
  Moon,
  MoreVertical,
  Redo2,
  RotateCcw,
  Ruler,
  Sun,
  Undo2,
} from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { AppLanguage, ThemeMode } from '@/src/types/configurator';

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

export function Header() {
  const projectName = useConfiguratorStore((s) => s.config.projectName);
  const pastLen = useConfiguratorStore((s) => s.past.length);
  const futureLen = useConfiguratorStore((s) => s.future.length);
  const savedCount = useConfiguratorStore((s) => s.savedDesigns.length);
  const themeMode = useConfiguratorStore((s) => s.themeMode);
  const workspaceMode = useConfiguratorStore((s) => s.workspaceMode);

  const setProjectName = useConfiguratorStore((s) => s.setProjectName);
  const setThemeMode = useConfiguratorStore((s) => s.setThemeMode);
  const setAppMode = useConfiguratorStore((s) => s.setAppMode);
  const setWorkspaceMode = useConfiguratorStore((s) => s.setWorkspaceMode);
  const undo = useConfiguratorStore((s) => s.undo);
  const redo = useConfiguratorStore((s) => s.redo);
  const resetDesign = useConfiguratorStore((s) => s.resetDesign);
  const setSavedModalOpen = useConfiguratorStore((s) => s.setSavedModalOpen);
  const setExportModalOpen = useConfiguratorStore((s) => s.setExportModalOpen);
  const setQuoteModalOpen = useConfiguratorStore((s) => s.setQuoteModalOpen);

  const { language, setLanguage, t } = useTranslation();

  const [editingName, setEditingName] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen && !moreMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (langMenuOpen && langRef.current && !langRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (moreMenuOpen && moreRef.current && !moreRef.current.contains(target)) {
        setMoreMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('touchstart', handleOutside);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('touchstart', handleOutside);
    };
  }, [langMenuOpen, moreMenuOpen]);

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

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
    <header className="h-12 md:h-14 shrink-0 bg-[var(--bg-sidebar)] border-b border-[var(--border-default)] px-3 md:px-5 flex items-center justify-between gap-2 md:gap-3 z-40 transition-colors">
      {/* Zone 1: Brand Wordmark + Project Name */}
      <div className="flex items-center gap-2.5 md:gap-3.5 min-w-0 flex-1 md:flex-initial">
        {/* Compact Mobile Brand + Name */}
        <div className="flex md:hidden items-center gap-2 min-w-0 flex-1">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[var(--accent)] shrink-0"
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
          <div className="min-w-0 flex-1">
            <span className="block font-display text-[9.5px] font-bold tracking-[0.12em] text-[var(--accent)] leading-none">
              {t.brandName}
            </span>
            {editingName ? (
              <input
                type="text"
                autoFocus
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') {
                    setEditingName(false);
                  }
                }}
                className="mt-0.5 w-full max-w-[175px] bg-[var(--bg-input)] border border-[var(--border-input-focus)] rounded px-1.5 py-0.5 text-xs font-medium text-[var(--text-input)] focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingName(true)}
                title={t.header.renameProjectHint}
                className="mt-0.5 block text-xs font-semibold text-[var(--text-primary)] truncate max-w-full text-start"
              >
                {projectName}
              </button>
            )}
          </div>
        </div>

        {/* Desktop & Tablet Brand + Project Name */}
        <div className="hidden md:flex items-center gap-3.5 min-w-0">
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

          <span className="h-4 w-px bg-[var(--border-default)] shrink-0" />

          {editingName ? (
            <input
              type="text"
              autoFocus
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={() => setEditingName(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  setEditingName(false);
                }
              }}
              className="bg-[var(--bg-input)] border border-[var(--border-input-focus)] rounded px-2.5 py-1 text-xs font-medium text-[var(--text-input)] focus:outline-none w-40 lg:w-48"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              title={t.header.renameProjectHint}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] truncate max-w-[130px] lg:max-w-[190px] text-start px-2 py-1 rounded hover:bg-[var(--bg-card-hover)] transition-colors"
            >
              {projectName}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Header Actions (Workspace Toggle + Save + More Menu) */}
      <div className="flex md:hidden items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() =>
            setWorkspaceMode(
              workspaceMode === '3d-studio' ? 'technical-drawings' : '3d-studio'
            )
          }
          title={
            workspaceMode === '3d-studio'
              ? t.header.workspaceDrawings
              : t.header.workspace3D
          }
          className={`inline-flex items-center gap-1 px-2 py-1.5 min-h-[34px] text-[11px] font-semibold border rounded transition-colors whitespace-nowrap ${
            workspaceMode === 'technical-drawings'
              ? 'border-[var(--accent)] bg-[var(--bg-active)] text-[var(--accent)]'
              : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
          }`}
        >
          {workspaceMode === '3d-studio' ? (
            <>
              <Ruler className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{t.header.workspaceDrawingsShort}</span>
            </>
          ) : (
            <>
              <Box className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{t.header.workspace3DShort}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setSavedModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--accent-border)] rounded transition-colors whitespace-nowrap"
        >
          <Bookmark className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>{t.workspace.save}</span>
        </button>

        <div ref={moreRef} className="relative">
          <button
            type="button"
            onClick={() => setMoreMenuOpen((v) => !v)}
            aria-label={t.workspace.moreActions}
            aria-expanded={moreMenuOpen}
            className="inline-flex items-center justify-center w-9 h-[34px] text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--accent-border)] rounded transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {moreMenuOpen && (
            <div className="absolute end-0 mt-1.5 w-60 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-md shadow-2xl p-2 space-y-2 z-50">
              {/* Undo / Redo / Reset */}
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    undo();
                    setMoreMenuOpen(false);
                  }}
                  disabled={pastLen === 0}
                  className="flex items-center justify-center gap-1 py-2 text-[11px] rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)] disabled:opacity-35"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>{t.header.undo}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    redo();
                    setMoreMenuOpen(false);
                  }}
                  disabled={futureLen === 0}
                  className="flex items-center justify-center gap-1 py-2 text-[11px] rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)] disabled:opacity-35"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                  <span>{t.header.redo}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDesign();
                    setMoreMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1 py-2 text-[11px] rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.header.reset}</span>
                </button>
              </div>

              {/* Theme Switcher */}
              <div className="space-y-1">
                <span className="block px-1 text-[10px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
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

              {/* Language Switcher */}
              <div className="space-y-1">
                <span className="block px-1 text-[10px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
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
                          setMoreMenuOpen(false);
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

              {/* Public View + Export + Request Quote */}
              <div className="pt-1 border-t border-[var(--border-default)] space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setAppMode('public');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                >
                  <Eye className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{t.header.publicView}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setExportModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{t.header.export}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setQuoteModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded bg-[var(--accent)] text-[var(--accent-contrast)]"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.header.requestQuote}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tablet & Desktop Zone 2: Workspace Mode Switcher, Theme, Language, History & Actions */}
      <div className="hidden md:flex items-center gap-1.5 lg:gap-2 shrink-0">
        {/* Return to Simplified Public View */}
        <button
          type="button"
          onClick={() => setAppMode('public')}
          title={t.header.publicView}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--accent-border)] rounded transition-colors whitespace-nowrap shrink-0"
        >
          <Eye className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span className="hidden xl:inline">{t.header.publicView}</span>
        </button>

        {/* Workspace Switcher: 3D Studio | Technical Drawings */}
        <div
          role="group"
          aria-label={t.header.workspaceSwitcherLabel}
          className="flex items-center border border-[var(--border-default)] rounded bg-[var(--bg-secondary)] p-0.5"
        >
          <button
            type="button"
            onClick={() => setWorkspaceMode('3d-studio')}
            aria-pressed={workspaceMode === '3d-studio'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-sm transition-colors whitespace-nowrap ${
              workspaceMode === '3d-studio'
                ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{t.header.workspace3D}</span>
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode('technical-drawings')}
            aria-pressed={workspaceMode === 'technical-drawings'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-sm transition-colors whitespace-nowrap ${
              workspaceMode === 'technical-drawings'
                ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>{t.header.workspaceDrawings}</span>
          </button>
        </div>

        {/* Theme Switcher: Light / Dark / System */}
        <div
          role="group"
          aria-label={t.header.theme}
          className="flex items-center border border-[var(--border-default)] rounded bg-[var(--bg-secondary)] p-0.5"
        >
          {THEME_OPTIONS.map(({ mode, label, Icon }) => {
            const active = themeMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setThemeMode(mode)}
                title={`${t.header.theme}: ${label}`}
                aria-label={`${t.header.theme}: ${label}`}
                aria-pressed={active}
                className={`p-1.5 rounded-sm transition-colors ${
                  active
                    ? 'bg-[var(--bg-active)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Language Switcher */}
        <div ref={langRef} className="relative">
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            aria-label={t.header.language}
            aria-expanded={langMenuOpen}
            title={t.header.language}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--accent-border)] rounded transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{currentLang.short}</span>
            <ChevronDown className="w-3 h-3 text-[var(--text-secondary)]" />
          </button>

          {langMenuOpen && (
            <div className="absolute end-0 mt-1.5 w-40 bg-[var(--bg-card)] border border-[var(--border-default)] rounded shadow-xl py-1 z-50">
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

        <div className="flex items-center border border-[var(--border-default)] rounded bg-[var(--bg-secondary)] p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={pastLen === 0}
            title={t.header.undo}
            aria-label={t.header.undo}
            className="p-1.5 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-35 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futureLen === 0}
            title={t.header.redo}
            aria-label={t.header.redo}
            className="p-1.5 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-35 transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={resetDesign}
          title={t.header.resetTitle}
          aria-label={t.header.reset}
          className="inline-flex items-center gap-1.5 px-2 lg:px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--border-strong)] rounded transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t.header.reset}</span>
        </button>

        <button
          type="button"
          onClick={() => setSavedModalOpen(true)}
          title={t.header.saved}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--accent-border)] rounded transition-colors whitespace-nowrap shrink-0"
        >
          <Bookmark className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span className="hidden lg:inline">
            {t.header.saved}
            {savedCount > 0 ? ` (${savedCount})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setExportModalOpen(true)}
          title={t.header.export}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--accent-border)] rounded transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t.header.export}</span>
        </button>

        {/* Zone 3: Primary CTA */}
        <button
          type="button"
          onClick={() => setQuoteModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] rounded transition-colors whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{t.header.requestQuote}</span>
        </button>
      </div>
    </header>
  );
}
