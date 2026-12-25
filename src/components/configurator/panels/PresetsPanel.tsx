import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { PresetThumbnail } from '@/src/components/configurator/PresetThumbnail';
import { FURNITURE_PRESETS } from '@/src/data/presets';
import { useTranslation } from '@/src/i18n/useTranslation';
import { formatTripleCm } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { PresetCategoryFilter } from '@/src/types/furniture';

const FILTER_TABS: PresetCategoryFilter[] = [
  'All',
  'Reception',
  'Retail',
  'Desk',
  'Table',
];

export function PresetsPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<PresetCategoryFilter>('All');

  const currentPresetId = useConfiguratorStore((s) => s.config.presetId);
  const unit = useConfiguratorStore((s) => s.unit);
  const applyPreset = useConfiguratorStore((s) => s.applyPreset);
  const { t, format, getPresetCopy } = useTranslation();

  const categoryLabels: Record<PresetCategoryFilter, string> = {
    All: t.presetsPanel.all,
    Reception: t.presetsPanel.reception,
    Retail: t.presetsPanel.retail,
    Desk: t.presetsPanel.desk,
    Table: t.presetsPanel.table,
  };

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FURNITURE_PRESETS.filter((preset) => {
      const matchesCategory =
        activeCategory === 'All' || preset.categoryGroup === activeCategory;
      const localized = getPresetCopy(preset.id, preset.name, preset.subtitle);
      const matchesSearch =
        !q ||
        preset.name.toLowerCase().includes(q) ||
        preset.subtitle.toLowerCase().includes(q) ||
        localized.name.toLowerCase().includes(q) ||
        localized.subtitle.toLowerCase().includes(q) ||
        preset.code.includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory, getPresetCopy]);

  const formatDims = (wCm: number, hCm: number, dCm: number) =>
    formatTripleCm(wCm, hCm, dCm, unit, t.units);

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.presetsPanel.searchPlaceholder}
          className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded ps-8 pe-7 py-2 lg:py-1.5 text-xs text-[var(--text-input)] placeholder:text-[var(--text-secondary)] focus:border-[var(--border-input-focus)] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={t.presetsPanel.clearSearch}
            className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs (Horizontally scrollable on mobile, 5-col grid on md/lg) */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar md:grid md:grid-cols-5 gap-1 p-1 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded">
        {FILTER_TABS.map((tab) => {
          const active = activeCategory === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveCategory(tab)}
              className={`shrink-0 py-1.5 px-2.5 md:px-1 text-[11px] md:text-[10px] font-medium rounded-sm transition-colors whitespace-nowrap md:truncate ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              {categoryLabels[tab]}
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
        <span>
          {format(t.presetsPanel.showingCount, {
            shown: filteredPresets.length,
            total: FURNITURE_PRESETS.length,
          })}
        </span>
        <span className="hidden sm:inline">{t.presetsPanel.clickToLoad}</span>
      </div>

      {/* Responsive Preset Grid (2-col on mobile, 1-col scrollable in desktop sidebar) */}
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:max-h-[380px] lg:overflow-y-auto lg:pe-1">
        {filteredPresets.length === 0 ? (
          <div className="col-span-full py-6 text-center text-xs text-[var(--text-secondary)] border border-dashed border-[var(--border-default)] rounded">
            {format(t.presetsPanel.noMatches, { query: searchQuery })}
          </div>
        ) : (
          filteredPresets.map((preset) => {
            const active = currentPresetId === preset.id;
            const { width, height, depth } = preset.config.dimensions;
            const localized = getPresetCopy(preset.id, preset.name, preset.subtitle);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`group w-full text-start p-2 lg:p-2.5 rounded border transition-colors ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--bg-active)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <PresetThumbnail config={preset.config} />

                <div className="mt-2 flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-mono-tabular text-[10px] text-[var(--accent)] shrink-0">
                        {preset.code}
                      </span>
                      <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {localized.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 text-[10px] text-[var(--text-secondary)] mt-0.5">
                      <span>{categoryLabels[preset.categoryGroup]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular dir-ltr">
                        {formatDims(width, height, depth)}
                      </span>
                    </div>
                  </div>

                  {active ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--accent)] shrink-0">
                      <Check className="w-3 h-3" />
                      <span className="hidden lg:inline">{t.presetsPanel.active}</span>
                    </span>
                  ) : (
                    <span className="hidden lg:inline text-[10px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] shrink-0">
                      {t.presetsPanel.select}
                    </span>
                  )}
                </div>

                <p className="hidden lg:line-clamp-2 text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
                  {localized.subtitle}
                </p>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
