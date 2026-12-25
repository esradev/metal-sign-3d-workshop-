import { TouchEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Bookmark,
  Download,
  FileText,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Redo2,
  RotateCcw,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import { AccessoriesPanel } from '@/src/components/configurator/panels/AccessoriesPanel';
import { BrandingPanel } from '@/src/components/configurator/panels/BrandingPanel';
import { CountertopPanel } from '@/src/components/configurator/panels/CountertopPanel';
import { DimensionsPanel } from '@/src/components/configurator/panels/DimensionsPanel';
import { EnvironmentPanel } from '@/src/components/configurator/panels/EnvironmentPanel';
import { FinishingPanel } from '@/src/components/configurator/panels/FinishingPanel';
import { FrontPanelsPanel } from '@/src/components/configurator/panels/FrontPanelsPanel';
import { GeometryPanel } from '@/src/components/configurator/panels/GeometryPanel';
import { LightingPanel } from '@/src/components/configurator/panels/LightingPanel';
import { MaterialsPanel } from '@/src/components/configurator/panels/MaterialsPanel';
import { PresetsPanel } from '@/src/components/configurator/panels/PresetsPanel';
import { ScaleEnvironmentPanel } from '@/src/components/configurator/panels/ScaleEnvironmentPanel';
import { SidePanelsPanel } from '@/src/components/configurator/panels/SidePanelsPanel';
import { PropertiesSidebar } from '@/src/components/layout/PropertiesSidebar';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  AppLanguage,
  MobileDesignSubTab,
  ThemeMode,
} from '@/src/types/configurator';

const DESIGN_SUBTABS: MobileDesignSubTab[] = [
  'presets',
  'dimensions',
  'geometry',
  'panels',
  'sides',
  'countertop',
  'finishing',
];

const LANG_OPTIONS: Array<{ code: AppLanguage; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'fa', label: 'فارسی' },
  { code: 'ar', label: 'العربية' },
];

export function MobileBottomSheet() {
  const mobileNavTab = useConfiguratorStore((s) => s.mobileNavTab);
  const setMobileNavTab = useConfiguratorStore((s) => s.setMobileNavTab);
  const mobileDesignSubTab = useConfiguratorStore((s) => s.mobileDesignSubTab);
  const setMobileDesignSubTab = useConfiguratorStore((s) => s.setMobileDesignSubTab);

  const themeMode = useConfiguratorStore((s) => s.themeMode);
  const setThemeMode = useConfiguratorStore((s) => s.setThemeMode);
  const undo = useConfiguratorStore((s) => s.undo);
  const redo = useConfiguratorStore((s) => s.redo);
  const pastLen = useConfiguratorStore((s) => s.past.length);
  const futureLen = useConfiguratorStore((s) => s.future.length);
  const resetDesign = useConfiguratorStore((s) => s.resetDesign);
  const savedCount = useConfiguratorStore((s) => s.savedDesigns.length);
  const setSavedModalOpen = useConfiguratorStore((s) => s.setSavedModalOpen);
  const setExportModalOpen = useConfiguratorStore((s) => s.setExportModalOpen);
  const setQuoteModalOpen = useConfiguratorStore((s) => s.setQuoteModalOpen);

  const { language, setLanguage, t } = useTranslation();

  const [expanded, setExpanded] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (mobileNavTab === 'none') return;
    setDragOffsetY(0);
    if (!sheetRef.current) return;
    gsap.killTweensOf(sheetRef.current);
    gsap.fromTo(
      sheetRef.current,
      { y: 42, opacity: 0.7 },
      { y: 0, opacity: 1, duration: 0.24, ease: 'power3.out' }
    );
  }, [mobileNavTab]);

  if (mobileNavTab === 'none') return null;

  const sheetTitle =
    mobileNavTab === 'design'
      ? t.workspace.mobileNav.design
      : mobileNavTab === 'environment'
      ? t.sidebar.secEnvironment
      : mobileNavTab === 'branding'
      ? t.sidebar.secBranding
      : mobileNavTab === 'materials'
      ? t.workspace.mobileNav.materials
      : mobileNavTab === 'lighting'
      ? t.workspace.lightingAndAccessories
      : mobileNavTab === 'scale'
      ? t.sidebar.secScaleEnvironment
      : t.workspace.specsAndPartTab;

  const onHandleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.touches[0].clientY;
  };

  const onHandleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = e.touches[0].clientY - dragStartYRef.current;
    // Allow dragging down to dismiss, or slight upward pull to expand
    if (dy > 0) {
      setDragOffsetY(Math.min(dy, 260));
    } else if (dy < -36 && !expanded) {
      setExpanded(true);
      dragStartYRef.current = e.touches[0].clientY;
      setDragOffsetY(0);
    }
  };

  const onHandleTouchEnd = () => {
    if (dragOffsetY > 75) {
      setMobileNavTab('none');
    }
    setDragOffsetY(0);
    dragStartYRef.current = null;
  };

  const THEME_MODES: Array<{
    mode: ThemeMode;
    label: string;
    Icon: typeof Sun;
  }> = [
    { mode: 'light', label: t.header.themeLight, Icon: Sun },
    { mode: 'dark', label: t.header.themeDark, Icon: Moon },
    { mode: 'system', label: t.header.themeSystem, Icon: Monitor },
  ];

  return (
    <div className="md:hidden fixed inset-0 bottom-safe-nav z-30 flex flex-col justify-end pointer-events-none">
      {/* Tap backdrop to close */}
      <button
        type="button"
        aria-label={t.workspace.closeDrawer}
        onClick={() => setMobileNavTab('none')}
        className="pointer-events-auto flex-1 w-full bg-black/35 backdrop-blur-[1px]"
      />

      {/* Slide-up Bottom Sheet */}
      <div
        ref={sheetRef}
        style={{
          transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
        }}
        className={`pointer-events-auto w-full bg-[var(--bg-sidebar)] border-t border-[var(--border-default)] rounded-t-2xl shadow-2xl flex flex-col overflow-hidden transition-[height,max-height] duration-200 ${
          expanded ? 'h-[80dvh] max-h-[82dvh]' : 'h-[55dvh] max-h-[64dvh]'
        }`}
      >
        {/* Drag Handle + Sheet Header */}
        <div
          onTouchStart={onHandleTouchStart}
          onTouchMove={onHandleTouchMove}
          onTouchEnd={onHandleTouchEnd}
          className="shrink-0 px-4 pt-2 pb-2.5 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] select-none touch-none"
        >
          <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mb-2" />
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] truncate">
              {sheetTitle}
            </h2>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? t.workspace.drawerCollapse : t.workspace.drawerExpand}
                aria-label={
                  expanded ? t.workspace.drawerCollapse : t.workspace.drawerExpand
                }
                className="p-2 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]"
              >
                {expanded ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMobileNavTab('none')}
                aria-label={t.workspace.closeDrawer}
                className="p-2 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Sub-Tabs for Design */}
          {mobileNavTab === 'design' && (
            <div className="mt-2 -mx-1 px-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {DESIGN_SUBTABS.map((sub) => {
                const active = mobileDesignSubTab === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setMobileDesignSubTab(sub)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.workspace.mobileDesignTabs[sub]}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Sheet Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {mobileNavTab === 'design' && (
            <div className="p-4 pb-8">
              {mobileDesignSubTab === 'presets' && <PresetsPanel />}
              {mobileDesignSubTab === 'dimensions' && <DimensionsPanel />}
              {mobileDesignSubTab === 'geometry' && <GeometryPanel />}
              {mobileDesignSubTab === 'panels' && <FrontPanelsPanel />}
              {mobileDesignSubTab === 'sides' && <SidePanelsPanel />}
              {mobileDesignSubTab === 'countertop' && <CountertopPanel />}
              {mobileDesignSubTab === 'finishing' && <FinishingPanel />}
            </div>
          )}

          {mobileNavTab === 'environment' && (
            <div className="p-4 pb-8">
              <EnvironmentPanel />
            </div>
          )}

          {mobileNavTab === 'branding' && (
            <div className="p-4 pb-8">
              <BrandingPanel />
            </div>
          )}

          {mobileNavTab === 'materials' && (
            <div className="p-4 pb-8">
              <MaterialsPanel />
            </div>
          )}

          {mobileNavTab === 'lighting' && (
            <div className="p-4 pb-8 space-y-5">
              <LightingPanel />
              <div className="border-t border-[var(--border-default)] pt-4 space-y-3">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.workspace.accessoriesHeading}
                </h3>
                <AccessoriesPanel />
              </div>
            </div>
          )}

          {mobileNavTab === 'scale' && (
            <div className="p-4 pb-8">
              <ScaleEnvironmentPanel />
            </div>
          )}

          {mobileNavTab === 'more' && (
            <div className="pb-8">
              {/* Studio & Project Quick Actions */}
              <div className="p-4 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-3">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.workspace.projectActions}
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavTab('none');
                      setSavedModalOpen(true);
                    }}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>
                      {t.header.saved}
                      {savedCount > 0 ? ` (${savedCount})` : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavTab('none');
                      setExportModalOpen(true);
                    }}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                  >
                    <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>{t.header.export}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavTab('none');
                      setQuoteModalOpen(true);
                    }}
                    className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold rounded bg-[var(--accent)] text-[var(--accent-contrast)]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.header.requestQuote}</span>
                  </button>
                </div>

                {/* History & Reset Row */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={undo}
                    disabled={pastLen === 0}
                    className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] disabled:opacity-40"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>{t.header.undo}</span>
                  </button>
                  <button
                    type="button"
                    onClick={redo}
                    disabled={futureLen === 0}
                    className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] disabled:opacity-40"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                    <span>{t.header.redo}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetDesign}
                    className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.header.reset}</span>
                  </button>
                </div>

                {/* Theme & Language Pickers */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="grid grid-cols-3 gap-1 p-1 rounded border border-[var(--border-default)] bg-[var(--bg-card)]">
                    {THEME_MODES.map(({ mode, label, Icon }) => {
                      const active = themeMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setThemeMode(mode)}
                          aria-label={label}
                          title={label}
                          className={`flex items-center justify-center py-1.5 rounded-sm transition-colors ${
                            active
                              ? 'bg-[var(--bg-active)] text-[var(--accent)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-1 p-1 rounded border border-[var(--border-default)] bg-[var(--bg-card)]">
                    {LANG_OPTIONS.map((item) => {
                      const active = item.code === language;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => setLanguage(item.code)}
                          className={`py-1.5 text-[11px] font-medium rounded-sm truncate transition-colors ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {item.code === 'en' ? 'EN' : item.code === 'fa' ? 'فا' : 'ع'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Technical Specs, Measurements & Selected Part Inspector */}
              <PropertiesSidebar />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
