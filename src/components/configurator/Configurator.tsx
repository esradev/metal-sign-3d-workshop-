import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ConfigurationSidebar } from '@/src/components/layout/ConfigurationSidebar';
import { Header } from '@/src/components/layout/Header';
import { MobileBottomNav } from '@/src/components/layout/MobileBottomNav';
import { MobileBottomSheet } from '@/src/components/layout/MobileBottomSheet';
import { PropertiesSidebar } from '@/src/components/layout/PropertiesSidebar';
import { useViewportBreakpoint } from '@/src/hooks/useViewportBreakpoint';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { TechnicalDrawingsWorkspace } from '@/src/components/drawings/TechnicalDrawingsWorkspace';
import { ExportModal } from './ExportModal';
import { QuoteModal } from './QuoteModal';
import { SavedDesignsModal } from './SavedDesignsModal';
import { Viewport } from './Viewport';

export function Configurator() {
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const mobileDrawerTab = useConfiguratorStore((s) => s.mobileDrawerTab);
  const workspaceMode = useConfiguratorStore((s) => s.workspaceMode);
  const setMobileDrawerTab = useConfiguratorStore((s) => s.setMobileDrawerTab);
  const setMobileNavTab = useConfiguratorStore((s) => s.setMobileNavTab);
  const syncSystemTheme = useConfiguratorStore((s) => s.syncSystemTheme);
  const undo = useConfiguratorStore((s) => s.undo);
  const redo = useConfiguratorStore((s) => s.redo);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const { layoutMode } = useViewportBreakpoint();
  const { language, t, isRtl } = useTranslation();

  // Keep <html lang> and <html dir> synchronized with active language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language, isRtl]);

  // Clear conflicting drawer state when resizing across mobile / tablet / desktop breakpoints
  useEffect(() => {
    if (layoutMode === 'desktop') {
      setMobileDrawerTab('none');
      setMobileNavTab('none');
    } else if (layoutMode === 'tablet') {
      setMobileNavTab('none');
    } else {
      setMobileDrawerTab('none');
    }
  }, [layoutMode, setMobileDrawerTab, setMobileNavTab]);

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

  // Studio keyboard shortcuts (Undo / Redo / Deselect)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isInput) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === 'Escape') {
        setSelectedPart(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, setSelectedPart]);

  // Logical chevron direction for start/end sidebars in LTR vs RTL
  const StartCollapseIcon = isRtl
    ? leftOpen
      ? ChevronRight
      : ChevronLeft
    : leftOpen
    ? ChevronLeft
    : ChevronRight;

  const EndCollapseIcon = isRtl
    ? rightOpen
      ? ChevronLeft
      : ChevronRight
    : rightOpen
    ? ChevronRight
    : ChevronLeft;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="h-dvh w-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden print:h-auto print:overflow-visible transition-colors"
    >
      <div className="print:hidden">
        <Header />
      </div>

      {workspaceMode === 'technical-drawings' ? (
        <main className="flex-1 flex min-h-0 relative overflow-hidden print:hidden bg-[var(--bg-workspace)]">
          <TechnicalDrawingsWorkspace />
        </main>
      ) : (
        <>
          {/* Main 3D Studio Workspace */}
          <main className="flex-1 flex min-h-0 relative overflow-hidden print:hidden bg-[var(--bg-workspace)] pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
            {/* Desktop (>=1024px) Start Sidebar (Left in LTR, Right in RTL) */}
            <aside
              className={`hidden lg:flex flex-col border-e border-[var(--border-default)] bg-[var(--bg-sidebar)] transition-[width] duration-200 shrink-0 ${
                leftOpen ? 'w-[336px]' : 'w-0 overflow-hidden border-e-0'
              }`}
            >
              <ConfigurationSidebar />
            </aside>

            {/* Desktop Start Drawer Collapse Button */}
            <button
              type="button"
              onClick={() => setLeftOpen(!leftOpen)}
              title={leftOpen ? t.workspace.collapseConfig : t.workspace.expandConfig}
              aria-label={
                leftOpen ? t.workspace.collapseConfig : t.workspace.expandConfig
              }
              className="hidden lg:flex items-center justify-center absolute top-1/2 -translate-y-1/2 z-20 w-5 h-12 bg-[var(--bg-card)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-e transition-all shadow-sm"
              style={{ insetInlineStart: leftOpen ? '336px' : '0px' }}
            >
              <StartCollapseIcon className="w-3.5 h-3.5" />
            </button>

            {/* Center 3D Viewport */}
            <section className="flex-1 min-w-0 h-full relative">
              <Viewport />

              {/* Tablet (768px - 1023px) Floating Drawer Trigger Pills */}
              <div className="hidden md:flex lg:hidden absolute top-3 end-3 z-20 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setMobileDrawerTab(
                      mobileDrawerTab === 'configure' ? 'none' : 'configure'
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border shadow-md backdrop-blur-xs transition-colors ${
                    mobileDrawerTab === 'configure'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                      : 'bg-[var(--bg-overlay)] text-[var(--text-primary)] border-[var(--border-default)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{t.workspace.configureTab}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setMobileDrawerTab(mobileDrawerTab === 'specs' ? 'none' : 'specs')
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border shadow-md backdrop-blur-xs transition-colors ${
                    mobileDrawerTab === 'specs'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                      : 'bg-[var(--bg-overlay)] text-[var(--text-primary)] border-[var(--border-default)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>{t.workspace.specsTab}</span>
                </button>
              </div>
            </section>

            {/* Desktop End Drawer Collapse Button */}
            <button
              type="button"
              onClick={() => setRightOpen(!rightOpen)}
              title={rightOpen ? t.workspace.collapseProps : t.workspace.expandProps}
              aria-label={
                rightOpen ? t.workspace.collapseProps : t.workspace.expandProps
              }
              className="hidden lg:flex items-center justify-center absolute top-1/2 -translate-y-1/2 z-20 w-5 h-12 bg-[var(--bg-card)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-s transition-all shadow-sm"
              style={{ insetInlineEnd: rightOpen ? '304px' : '0px' }}
            >
              <EndCollapseIcon className="w-3.5 h-3.5" />
            </button>

            {/* Desktop (>=1024px) End Sidebar (Right in LTR, Left in RTL) */}
            <aside
              className={`hidden lg:flex flex-col border-s border-[var(--border-default)] bg-[var(--bg-sidebar)] transition-[width] duration-200 shrink-0 ${
                rightOpen ? 'w-[304px]' : 'w-0 overflow-hidden border-s-0'
              }`}
            >
              <PropertiesSidebar />
            </aside>

            {/* Tablet (768px - 1023px) Single Non-Overlapping Collapsible Side Drawer */}
            {mobileDrawerTab !== 'none' && (
              <div className="hidden md:flex lg:hidden absolute inset-0 z-30">
                <button
                  type="button"
                  aria-label={t.workspace.closeDrawer}
                  onClick={() => setMobileDrawerTab('none')}
                  className={`flex-1 bg-black/35 backdrop-blur-[1px] ${
                    mobileDrawerTab === 'configure' ? 'order-2' : 'order-1'
                  }`}
                />
                <aside
                  className={`w-[380px] max-w-[82vw] h-full bg-[var(--bg-sidebar)] border-[var(--border-default)] shadow-2xl flex flex-col ${
                    mobileDrawerTab === 'configure'
                      ? 'order-1 border-e'
                      : 'order-2 border-s'
                  }`}
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-secondary)]">
                    <span className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {mobileDrawerTab === 'configure'
                        ? t.workspace.configControlsDrawer
                        : t.workspace.propsDimsDrawer}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileDrawerTab('none')}
                      aria-label={t.workspace.closeDrawer}
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden">
                    {mobileDrawerTab === 'configure' ? (
                      <ConfigurationSidebar />
                    ) : (
                      <PropertiesSidebar />
                    )}
                  </div>
                </aside>
              </div>
            )}
          </main>

          {/* Mobile (<768px) GSAP Bottom Sheet & Fixed Bottom Navigation */}
          <MobileBottomSheet />
          <MobileBottomNav />
        </>
      )}

      {/* Modals */}
      <SavedDesignsModal />
      <ExportModal />
      <QuoteModal />
    </div>
  );
}
