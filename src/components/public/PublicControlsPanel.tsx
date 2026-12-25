import { useMemo, useState } from 'react';
import { Check, RotateCcw, Search, X } from 'lucide-react';
import { PresetThumbnail } from '@/src/components/configurator/PresetThumbnail';
import { Slider } from '@/src/components/ui/Slider';
import { ENVIRONMENT_PRESETS } from '@/src/data/environmentPresets';
import { FURNITURE_PRESETS } from '@/src/data/presets';
import { useTranslation } from '@/src/i18n/useTranslation';
import { resolveStructureStyle } from '@/src/lib/geometry/polygonGenerator';
import { formatCmValue, formatTripleCm } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  DimensionUnit,
  HumanModelId,
  HumanPositionPreset,
} from '@/src/types/configurator';
import { EnvironmentCategory, RoomLightingPreset } from '@/src/types/environment';
import { LEDColorPreset, PresetCategoryFilter } from '@/src/types/furniture';

export type PublicTabId = 'models' | 'size' | 'scene' | 'light';

const CATEGORY_FILTERS: PresetCategoryFilter[] = [
  'All',
  'Reception',
  'Retail',
  'Desk',
  'Table',
];

const ROOM_LIGHT_PRESETS: RoomLightingPreset[] = [
  'natural-daylight',
  'warm-interior',
  'neutral-office',
  'cool-commercial',
  'evening',
  'mixed',
];

const LED_SWATCHES = ['#FFB56B', '#F4F1EA', '#CFE4FF', '#FF8E53', '#6EE7B7', '#60A5FA'];

interface PublicControlsPanelProps {
  activeTab: PublicTabId;
  activeCategory: PresetCategoryFilter;
  onSelectCategory: (cat: PresetCategoryFilter) => void;
}

export function PublicControlsPanel({
  activeTab,
  activeCategory,
  onSelectCategory,
}: PublicControlsPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [roomFilter, setRoomFilter] = useState<'all' | EnvironmentCategory>('all');

  const config = useConfiguratorStore((s) => s.config);
  const unit = useConfiguratorStore((s) => s.unit);
  const environment = useConfiguratorStore((s) => s.environment);
  const studioTheme = useConfiguratorStore((s) => s.studioTheme);
  const showHuman = useConfiguratorStore((s) => s.showHuman);
  const humanModel = useConfiguratorStore((s) => s.humanModel);
  const humanHeightCm = useConfiguratorStore((s) => s.humanHeightCm);
  const humanPositionPreset = useConfiguratorStore((s) => s.humanPositionPreset);

  const applyPreset = useConfiguratorStore((s) => s.applyPreset);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const setUnit = useConfiguratorStore((s) => s.setUnit);
  const setShowHuman = useConfiguratorStore((s) => s.setShowHuman);
  const setHumanModel = useConfiguratorStore((s) => s.setHumanModel);
  const setHumanHeightCm = useConfiguratorStore((s) => s.setHumanHeightCm);
  const setHumanPositionPreset = useConfiguratorStore((s) => s.setHumanPositionPreset);
  const applyEnvironmentPreset = useConfiguratorStore((s) => s.applyEnvironmentPreset);
  const setRoomLightingPreset = useConfiguratorStore((s) => s.setRoomLightingPreset);
  const updateEnvironment = useConfiguratorStore((s) => s.updateEnvironment);
  const toggleStudioTheme = useConfiguratorStore((s) => s.toggleStudioTheme);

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
        preset.code.includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory, getPresetCopy]);

  const filteredRooms = useMemo(() => {
    if (roomFilter === 'all') return ENVIRONMENT_PRESETS;
    return ENVIRONMENT_PRESETS.filter((room) => room.category === roomFilter);
  }, [roomFilter]);

  const fmt = (cm: number) => formatCmValue(cm, unit, t.units);

  const setDim = (key: 'width' | 'height' | 'depth', value: number) => {
    const structureStyle = resolveStructureStyle(config);
    updateConfig((draft) => {
      draft.dimensions[key] = value;
      const minHeight =
        structureStyle === 'table-pedestal'
          ? draft.dimensions.countertopThickness + 16
          : draft.dimensions.baseHeight + draft.dimensions.countertopThickness + 18;
      if (draft.dimensions.height < minHeight) {
        draft.dimensions.height = minHeight;
      }
      return draft;
    });
  };

  const resetDimensions = () => {
    const preset = FURNITURE_PRESETS.find((p) => p.id === config.presetId);
    if (!preset) return;
    updateConfig((draft) => {
      draft.dimensions = { ...preset.config.dimensions };
      return draft;
    });
  };

  if (activeTab === 'models') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.publicView.modelsTitle}
          </h2>
          <span className="text-xs text-[var(--text-secondary)] font-mono-tabular">
            {format(t.publicView.showingModels, { shown: filteredPresets.length })}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.presetsPanel.searchPlaceholder}
            className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded-md ps-8 pe-8 py-2 text-xs text-[var(--text-input)] placeholder:text-[var(--text-secondary)] focus:border-[var(--border-input-focus)] focus:outline-none"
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

        {/* Category Filter Tabs */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1 p-1 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-md">
          {CATEGORY_FILTERS.map((tab) => {
            const active = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectCategory(tab)}
                className={`flex-1 shrink-0 py-1.5 px-2 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap ${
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

        {/* Model Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {filteredPresets.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-[var(--text-secondary)] border border-dashed border-[var(--border-default)] rounded-md">
              {format(t.presetsPanel.noMatches, { query: searchQuery })}
            </div>
          ) : (
            filteredPresets.map((preset) => {
              const active = config.presetId === preset.id;
              const { width, height, depth } = preset.config.dimensions;
              const localized = getPresetCopy(preset.id, preset.name, preset.subtitle);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`group w-full text-start p-2.5 rounded-md border transition-colors ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)]'
                      : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <PresetThumbnail config={preset.config} />
                  <div className="mt-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {localized.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[var(--text-secondary)]">
                        <span>{categoryLabels[preset.categoryGroup]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular dir-ltr">
                          {formatTripleCm(width, height, depth, unit, t.units)}
                        </span>
                      </div>
                    </div>
                    {active && (
                      <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'size') {
    const units: DimensionUnit[] = ['cm', 'mm', 'm'];
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.publicView.sizeTitle}
          </h2>
          <button
            type="button"
            onClick={resetDimensions}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t.publicView.resetSize}</span>
          </button>
        </div>

        {/* Unit Selector */}
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--text-secondary)]">
            {t.publicView.unitLabel}
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-md">
            {units.map((u) => {
              const active = unit === u;
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`py-1.5 text-xs font-medium rounded-sm transition-colors ${
                    active
                      ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.units[u]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 pt-1 border-t border-[var(--border-default)]">
          <Slider
            label={t.dimensionsPanel.width}
            value={config.dimensions.width}
            min={50}
            max={420}
            step={5}
            displayValue={fmt(config.dimensions.width)}
            onChange={(v) => setDim('width', v)}
          />

          <Slider
            label={t.dimensionsPanel.height}
            value={config.dimensions.height}
            min={35}
            max={125}
            step={1}
            displayValue={fmt(config.dimensions.height)}
            onChange={(v) => setDim('height', v)}
          />

          <Slider
            label={t.dimensionsPanel.depth}
            value={config.dimensions.depth}
            min={35}
            max={120}
            step={1}
            displayValue={fmt(config.dimensions.depth)}
            onChange={(v) => setDim('depth', v)}
          />
        </div>

        {/* Clean Dimensions Summary */}
        <div className="pt-4 border-t border-[var(--border-default)] grid grid-cols-3 gap-2 text-center">
          <div className="py-2.5 px-2 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-default)]">
            <span className="block text-[11px] text-[var(--text-secondary)]">
              {t.dimensionsPanel.width}
            </span>
            <span className="mt-0.5 block text-xs font-semibold font-mono-tabular dir-ltr text-[var(--text-primary)]">
              {fmt(config.dimensions.width)}
            </span>
          </div>
          <div className="py-2.5 px-2 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-default)]">
            <span className="block text-[11px] text-[var(--text-secondary)]">
              {t.dimensionsPanel.height}
            </span>
            <span className="mt-0.5 block text-xs font-semibold font-mono-tabular dir-ltr text-[var(--text-primary)]">
              {fmt(config.dimensions.height)}
            </span>
          </div>
          <div className="py-2.5 px-2 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-default)]">
            <span className="block text-[11px] text-[var(--text-secondary)]">
              {t.dimensionsPanel.depth}
            </span>
            <span className="mt-0.5 block text-xs font-semibold font-mono-tabular dir-ltr text-[var(--text-primary)]">
              {fmt(config.dimensions.depth)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'scene') {
    const personModels: Array<{ id: HumanModelId; label: string }> = [
      { id: 'standing-male', label: t.publicView.personMale },
      { id: 'standing-female', label: t.publicView.personFemale },
      { id: 'seated-adult', label: t.publicView.personSeated },
    ];

    const personPositions: Array<{ id: HumanPositionPreset; label: string }> = [
      { id: 'front-left', label: t.publicView.posLeft },
      { id: 'front-center', label: t.publicView.posFront },
      { id: 'front-right', label: t.publicView.posRight },
      { id: 'behind', label: t.publicView.posBehind },
    ];

    const roomFilters: Array<{ id: 'all' | EnvironmentCategory; label: string }> = [
      { id: 'all', label: t.publicView.roomAll },
      { id: 'residential-office', label: t.publicView.roomOffice },
      { id: 'commercial-retail', label: t.publicView.roomRetail },
    ];

    return (
      <div className="space-y-5">
        {/* Add Person Section */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t.publicView.personTitle}
            </h2>
            <button
              type="button"
              role="switch"
              aria-checked={showHuman}
              aria-label={t.publicView.showPerson}
              onClick={() => setShowHuman(!showHuman)}
              className={`w-10 h-5 rounded-full transition-colors p-0.5 shrink-0 ${
                showHuman ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-[var(--bg-sidebar)] transition-transform ${
                  showHuman ? 'ltr:translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {showHuman && (
            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <span className="block text-xs text-[var(--text-secondary)]">
                  {t.publicView.personType}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {personModels.map((item) => {
                    const active = humanModel === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setHumanModel(item.id)}
                        className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors truncate ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs text-[var(--text-secondary)]">
                  {t.publicView.personPosition}
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {personPositions.map((pos) => {
                    const active = humanPositionPreset === pos.id;
                    return (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => setHumanPositionPreset(pos.id)}
                        className={`py-1.5 px-1 text-[11px] font-medium rounded-md border transition-colors truncate ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {pos.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Slider
                label={t.publicView.personHeight}
                value={humanHeightCm}
                min={150}
                max={200}
                step={1}
                displayValue={`${humanHeightCm} ${t.units.cm}`}
                onChange={setHumanHeightCm}
              />
            </div>
          )}
        </section>

        {/* Room Selection Section */}
        <section className="space-y-3 pt-4 border-t border-[var(--border-default)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t.publicView.roomTitle}
            </h2>
            <button
              type="button"
              onClick={() => applyEnvironmentPreset('studio-default')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                !environment.enabled
                  ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                  : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.publicView.simpleStudio}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-md">
            {roomFilters.map((filter) => {
              const active = roomFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setRoomFilter(filter.id)}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-sm transition-colors truncate ${
                    active
                      ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            {filteredRooms.map((room) => {
              const active = environment.enabled && environment.presetId === room.id;
              const name = t.environmentPanel.presetNames[room.id] ?? room.id;
              const roomDims = `${(room.config.dimensions.widthMm / 1000).toFixed(1)} × ${(
                room.config.dimensions.lengthMm / 1000
              ).toFixed(1)} ${t.units.m}`;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => applyEnvironmentPreset(room.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md border text-start transition-colors ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)]'
                      : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-medium text-[var(--text-primary)] truncate">
                      {name}
                    </span>
                    <span className="block text-[11px] font-mono-tabular dir-ltr text-[var(--text-secondary)]">
                      {roomDims}
                    </span>
                  </div>
                  {active && <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // activeTab === 'light'
  const led = config.led;
  const ledTemps: Array<{ id: LEDColorPreset; label: string; color: string }> = [
    { id: 'warm-white', label: t.lightingPanel.warmWhite, color: '#FFB56B' },
    { id: 'neutral-white', label: t.lightingPanel.neutralWhite, color: '#F4F1EA' },
    { id: 'cool-white', label: t.lightingPanel.coolWhite, color: '#CFE4FF' },
  ];

  return (
    <div className="space-y-5">
      {/* Studio or Room Lighting */}
      {environment.enabled ? (
        <section className="space-y-3.5">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.publicView.roomLightTitle}
          </h2>
          <div className="grid grid-cols-2 gap-1.5">
            {ROOM_LIGHT_PRESETS.map((presetId) => {
              const active = environment.lighting.preset === presetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => setRoomLightingPreset(presetId)}
                  className={`py-2 px-2.5 text-xs font-medium rounded-md border text-start truncate transition-colors ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                      : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  {t.environmentPanel.lightingPresets[presetId] ?? presetId}
                </button>
              );
            })}
          </div>
          <Slider
            label={t.publicView.roomBrightness}
            value={environment.lighting.intensity}
            min={0.4}
            max={2.0}
            step={0.05}
            displayValue={`${Math.round(environment.lighting.intensity * 100)}%`}
            onChange={(v) =>
              updateEnvironment((draft) => {
                draft.lighting.intensity = v;
                return draft;
              })
            }
          />
        </section>
      ) : (
        <section className="space-y-3">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.publicView.studioMoodTitle}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                if (studioTheme !== 'dark-gallery') toggleStudioTheme();
              }}
              className={`py-2.5 px-3 text-xs font-medium rounded-md border transition-colors ${
                studioTheme === 'dark-gallery'
                  ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                  : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.publicView.darkGallery}
            </button>
            <button
              type="button"
              onClick={() => {
                if (studioTheme !== 'warm-showroom') toggleStudioTheme();
              }}
              className={`py-2.5 px-3 text-xs font-medium rounded-md border transition-colors ${
                studioTheme === 'warm-showroom'
                  ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                  : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.publicView.warmShowroom}
            </button>
          </div>
        </section>
      )}

      {/* Counter Integrated LED Lighting */}
      <section className="space-y-3.5 pt-4 border-t border-[var(--border-default)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.publicView.counterLedTitle}
          </h2>
          <button
            type="button"
            role="switch"
            aria-checked={led.enabled}
            aria-label={t.publicView.counterLedToggle}
            onClick={() =>
              updateConfig((draft) => {
                draft.led.enabled = !draft.led.enabled;
                return draft;
              })
            }
            className={`w-10 h-5 rounded-full transition-colors p-0.5 shrink-0 ${
              led.enabled ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-[var(--bg-sidebar)] transition-transform ${
                led.enabled ? 'ltr:translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {led.enabled && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--text-secondary)]">
                {t.lightingPanel.colorTemp}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {ledTemps.map((temp) => {
                  const active = led.colorPreset === temp.id;
                  return (
                    <button
                      key={temp.id}
                      type="button"
                      onClick={() =>
                        updateConfig((draft) => {
                          draft.led.colorPreset = temp.id;
                          draft.led.color = temp.color;
                          return draft;
                        })
                      }
                      className={`py-2 px-1.5 text-xs rounded-md border transition-colors truncate ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                          : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {temp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {LED_SWATCHES.map((hex) => {
                const active = led.color.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={hex}
                    onClick={() =>
                      updateConfig((draft) => {
                        draft.led.colorPreset = 'custom';
                        draft.led.color = hex;
                        return draft;
                      })
                    }
                    className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-105 ${
                      active ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>

            <Slider
              label={t.publicView.ledBrightness}
              value={led.intensity}
              min={0.2}
              max={3.0}
              step={0.1}
              displayValue={`${Math.round(led.intensity * 100)}%`}
              onChange={(v) =>
                updateConfig((draft) => {
                  draft.led.intensity = v;
                  return draft;
                })
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
