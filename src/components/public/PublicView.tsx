import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { QuoteModal } from '@/src/components/configurator/QuoteModal';
import { useTranslation } from '@/src/i18n/useTranslation';
import { PresetCategoryFilter } from '@/src/types/furniture';
import {
  AtelierCatalogIcon,
  DimensionFrameIcon,
  DockChevronIcon,
  LuminaireIcon,
  SpatialRoomIcon,
} from './LuxuryIcons';
import { PublicControlsPanel, PublicTabId } from './PublicControlsPanel';
import { PublicHeader } from './PublicHeader';
import { PublicTourGuide } from './PublicTourGuide';
import { PublicViewport } from './PublicViewport';

const TOUR_STORAGE_KEY = 'metal_sign_public_tour_seen_v1';

export function PublicView() {
  const [activeTab, setActiveTab] = useState<PublicTabId>('models');
  const [activeCategory, setActiveCategory] = useState<PresetCategoryFilter>('All');
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const { t, isRtl } = useTranslation();

  // Gently launch the interactive tour once for first-time visitors
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(TOUR_STORAGE_KEY) === '1';
    } catch {
      seen = true;
    }
    if (seen) return;
    const timer = window.setTimeout(() => setTourOpen(true), 650);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCloseTour = useCallback(() => {
    setTourOpen(false);
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleStartTour = useCallback(() => {
    setMobileSheetOpen(false);
    setDesktopPanelOpen(true);
    setActiveTab('models');
    setTourOpen(true);
  }, []);

  const handleFocusTab = useCallback((tab: PublicTabId, openPanel: boolean) => {
    setActiveTab(tab);
    if (openPanel && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setDesktopPanelOpen(true);
    }
  }, []);

  const tabs: Array<{
    id: PublicTabId;
    label: string;
    Icon: typeof AtelierCatalogIcon;
  }> = [
    { id: 'models', label: t.publicView.tabs.models, Icon: AtelierCatalogIcon },
    { id: 'size', label: t.publicView.tabs.size, Icon: DimensionFrameIcon },
    { id: 'scene', label: t.publicView.tabs.scene, Icon: SpatialRoomIcon },
    { id: 'light', label: t.publicView.tabs.light, Icon: LuminaireIcon },
  ];

  const handleHeaderCategorySelect = (cat: PresetCategoryFilter) => {
    setActiveCategory(cat);
    setActiveTab('models');
    setDesktopPanelOpen(true);
  };

  const handleDesktopTabClick = (tab: PublicTabId) => {
    if (desktopPanelOpen && activeTab === tab) {
      setDesktopPanelOpen(false);
    } else {
      setActiveTab(tab);
      setDesktopPanelOpen(true);
    }
  };

  const handleMobileTabClick = (tab: PublicTabId) => {
    if (mobileSheetOpen && activeTab === tab) {
      setMobileSheetOpen(false);
    } else {
      setActiveTab(tab);
      setMobileSheetOpen(true);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="h-dvh w-screen relative overflow-hidden bg-[var(--bg-workspace)] text-[var(--text-primary)] transition-colors"
    >
      {/* Full-Bleed Live 3D Showroom Stage */}
      <PublicViewport panelOpen={desktopPanelOpen} />

      {/* Floating Glass Header */}
      <PublicHeader
        activeCategory={activeCategory}
        onSelectCategory={handleHeaderCategorySelect}
        onStartTour={handleStartTour}
      />

      {/* Desktop (>=1024px) Floating Atelier Panel + Slim Vertical Icon Dock */}
      <div className="hidden lg:flex items-stretch gap-2.5 absolute top-20 bottom-6 end-5 z-30 pointer-events-none">
        {desktopPanelOpen && (
          <aside className="pointer-events-auto w-[312px] flex flex-col bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-glass)] shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                {(() => {
                  const current = tabs.find((tab) => tab.id === activeTab);
                  const Icon = current?.Icon ?? AtelierCatalogIcon;
                  return (
                    <>
                      <Icon className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      <span className="font-display text-xs font-semibold tracking-[0.06em] text-[var(--text-primary)] truncate">
                        {current?.label}
                      </span>
                    </>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={() => setDesktopPanelOpen(false)}
                title={t.publicView.hidePanel}
                aria-label={t.publicView.hidePanel}
                className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
              >
                <DockChevronIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4">
              <PublicControlsPanel
                activeTab={activeTab}
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
              />
            </div>
          </aside>
        )}

        {/* Slim Floating Vertical Tool Rail */}
        <nav
          aria-label={t.publicView.openControls}
          className="pointer-events-auto w-[66px] self-center flex flex-col items-center gap-1.5 p-1.5 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-2xl shadow-2xl"
        >
          {tabs.map(({ id, label, Icon }) => {
            const active = desktopPanelOpen && activeTab === id;
            return (
              <button
                key={id}
                data-tour={`tab-${id}`}
                type="button"
                onClick={() => handleDesktopTabClick(id)}
                title={label}
                aria-pressed={active}
                className={`relative w-full py-2.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all duration-150 ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-md'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-none truncate max-w-full">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile & Tablet (<1024px) Floating Translucent Bottom Sheet */}
      {mobileSheetOpen && (
        <div className="lg:hidden fixed inset-x-3 bottom-[4.75rem] z-30 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] shadow-2xl rounded-2xl max-h-[54dvh] flex flex-col overflow-hidden pb-safe">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-glass)] shrink-0">
            <span className="font-display text-xs font-semibold tracking-[0.04em] text-[var(--text-primary)]">
              {tabs.find((tab) => tab.id === activeTab)?.label}
            </span>
            <button
              type="button"
              onClick={() => setMobileSheetOpen(false)}
              aria-label={t.publicView.closeControls}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-card-hover)]"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t.publicView.closeControls}</span>
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4">
            <PublicControlsPanel
              activeTab={activeTab}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />
          </div>
        </div>
      )}

      {/* Mobile & Tablet (<1024px) Floating 4-Icon Dock */}
      <nav
        aria-label={t.publicView.openControls}
        className="lg:hidden fixed inset-x-3 bottom-2.5 z-40 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-2xl shadow-2xl p-1 pb-[max(0.25rem,env(safe-area-inset-bottom,0px))]"
      >
        <div className="grid grid-cols-4 gap-1">
          {tabs.map(({ id, label, Icon }) => {
            const active = mobileSheetOpen && activeTab === id;
            return (
              <button
                key={id}
                data-tour={`tab-${id}`}
                type="button"
                onClick={() => handleMobileTabClick(id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="truncate max-w-full px-1 leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Interactive Guided Spotlight Tour */}
      <PublicTourGuide
        open={tourOpen}
        onClose={handleCloseTour}
        onFocusTab={handleFocusTab}
      />

      <QuoteModal />
    </div>
  );
}
