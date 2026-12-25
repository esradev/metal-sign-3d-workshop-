import { useState } from 'react';
import { Home, LayoutGrid, Maximize2, SunMedium, X } from 'lucide-react';
import { QuoteModal } from '@/src/components/configurator/QuoteModal';
import { useTranslation } from '@/src/i18n/useTranslation';
import { PresetCategoryFilter } from '@/src/types/furniture';
import { PublicControlsPanel, PublicTabId } from './PublicControlsPanel';
import { PublicHeader } from './PublicHeader';
import { PublicViewport } from './PublicViewport';

export function PublicView() {
  const [activeTab, setActiveTab] = useState<PublicTabId>('models');
  const [activeCategory, setActiveCategory] = useState<PresetCategoryFilter>('All');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const { t, isRtl } = useTranslation();

  const tabs: Array<{ id: PublicTabId; label: string; Icon: typeof LayoutGrid }> = [
    { id: 'models', label: t.publicView.tabs.models, Icon: LayoutGrid },
    { id: 'size', label: t.publicView.tabs.size, Icon: Maximize2 },
    { id: 'scene', label: t.publicView.tabs.scene, Icon: Home },
    { id: 'light', label: t.publicView.tabs.light, Icon: SunMedium },
  ];

  const handleHeaderCategorySelect = (cat: PresetCategoryFilter) => {
    setActiveCategory(cat);
    setActiveTab('models');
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
      className="h-dvh w-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden transition-colors"
    >
      <PublicHeader
        activeCategory={activeCategory}
        onSelectCategory={handleHeaderCategorySelect}
      />

      {/* Main Simplified Showroom Area */}
      <main className="flex-1 flex min-h-0 relative overflow-hidden bg-[var(--bg-workspace)] pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
        {/* Dominant Live 3D Stage */}
        <section className="flex-1 min-w-0 h-full relative">
          <PublicViewport />
        </section>

        {/* Desktop (>=1024px) Clean 4-Tab Controls Rail */}
        <aside className="hidden lg:flex flex-col w-[336px] shrink-0 border-s border-[var(--border-default)] bg-[var(--bg-sidebar)]">
          <div
            role="tablist"
            className="grid grid-cols-4 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] shrink-0"
          >
            {tabs.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`relative flex flex-col items-center justify-center gap-1 py-3 px-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'text-[var(--accent)] font-semibold bg-[var(--bg-sidebar)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-full">{label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-2 h-[2px] bg-[var(--accent)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4">
            <PublicControlsPanel
              activeTab={activeTab}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />
          </div>
        </aside>

        {/* Mobile & Tablet (<1024px) Expandable Bottom Controls Sheet */}
        {mobileSheetOpen && (
          <div className="lg:hidden fixed inset-x-0 bottom-safe-nav z-30 bg-[var(--bg-sidebar)] border-t border-[var(--border-default)] shadow-2xl rounded-t-xl max-h-[54dvh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-default)] shrink-0">
              <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
                {tabs.find((tab) => tab.id === activeTab)?.label}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label={t.publicView.closeControls}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)]"
              >
                <X className="w-3.5 h-3.5" />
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
      </main>

      {/* Mobile & Tablet (<1024px) Simple 4-Tab Bottom Navigation */}
      <nav
        aria-label={t.publicView.openControls}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-sidebar)] border-t border-[var(--border-default)] pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          {tabs.map(({ id, label, Icon }) => {
            const active = mobileSheetOpen && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleMobileTabClick(id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-1">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <QuoteModal />
    </div>
  );
}
