import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { PresetThumbnail } from '@/src/components/configurator/PresetThumbnail';
import { Slider } from '@/src/components/ui/Slider';
import { ENVIRONMENT_PRESETS } from '@/src/data/environmentPresets';
import { FURNITURE_PRESETS } from '@/src/data/presets';
import { useTranslation } from '@/src/i18n/useTranslation';
import { ROOM_LIGHTING_PRESETS, kelvinToHex } from '@/src/lib/environment/roomMath';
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
import {
  FemaleScaleGlyph,
  MaleScaleGlyph,
  ResetOrbitIcon,
  SeatedScaleGlyph,
} from './LuxuryIcons';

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

function LiveProportionDiagram({
  width,
  height,
  depth,
  widthLabel,
  heightLabel,
  depthLabel,
}: {
  width: number;
  height: number;
  depth: number;
  widthLabel: string;
  heightLabel: string;
  depthLabel: string;
}) {
  const maxW = 420;
  const maxH = 125;
  const maxD = 120;

  const w = 36 + (Math.min(width, maxW) / maxW) * 86;
  const h = 22 + (Math.min(height, maxH) / maxH) * 44;
  const d = 14 + (Math.min(depth, maxD) / maxD) * 24;

  const cx = 132;
  const cy = 96;
  const iso = (x: number, y: number, z: number): [number, number] => [
    cx + x * 0.72 - z * 0.78,
    cy - y + x * 0.24 + z * 0.34,
  ];
  const pts = (list: Array<[number, number]>) =>
    list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  const topFace = [
    iso(-w / 2, h, -d / 2),
    iso(w / 2, h, -d / 2),
    iso(w / 2, h, d / 2),
    iso(-w / 2, h, d / 2),
  ];
  const frontFace = [
    iso(-w / 2, 0, d / 2),
    iso(w / 2, 0, d / 2),
    iso(w / 2, h, d / 2),
    iso(-w / 2, h, d / 2),
  ];
  const sideFace = [
    iso(w / 2, 0, d / 2),
    iso(w / 2, 0, -d / 2),
    iso(w / 2, h, -d / 2),
    iso(w / 2, h, d / 2),
  ];

  const [wx1, wy1] = iso(-w / 2, -6, d / 2 + 8);
  const [wx2, wy2] = iso(w / 2, -6, d / 2 + 8);
  const [hx1, hy1] = iso(w / 2 + 10, 0, -d / 2);
  const [hx2, hy2] = iso(w / 2 + 10, h, -d / 2);
  const [dx1, dy1] = iso(-w / 2 - 10, -2, -d / 2);
  const [dx2, dy2] = iso(-w / 2 - 10, -2, d / 2);

  return (
    <svg
      viewBox="0 0 264 134"
      direction="ltr"
      className="w-full h-32 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-secondary)]/55"
      aria-hidden="true"
    >
      {/* Subtle architectural baseline */}
      <ellipse
        cx={cx}
        cy={cy + 8}
        rx={w * 0.56 + 18}
        ry={16}
        fill="var(--accent)"
        fillOpacity="0.06"
      />

      {/* Isometric Box */}
      <polygon
        points={pts(sideFace)}
        fill="var(--bg-card)"
        fillOpacity="0.85"
        stroke="var(--border-strong)"
        strokeWidth="1"
      />
      <polygon
        points={pts(frontFace)}
        fill="var(--accent)"
        fillOpacity="0.13"
        stroke="var(--accent)"
        strokeWidth="1.2"
      />
      <polygon
        points={pts(topFace)}
        fill="var(--accent)"
        fillOpacity="0.22"
        stroke="var(--accent)"
        strokeWidth="1.2"
      />

      {/* Width Guide */}
      <line
        x1={wx1}
        y1={wy1}
        x2={wx2}
        y2={wy2}
        stroke="var(--accent)"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      <text
        x={(wx1 + wx2) / 2}
        y={(wy1 + wy2) / 2 + 12}
        textAnchor="middle"
        fill="var(--text-primary)"
        fontSize="9.5"
        className="font-mono-tabular"
      >
        {widthLabel}
      </text>

      {/* Height Guide */}
      <line
        x1={hx1}
        y1={hy1}
        x2={hx2}
        y2={hy2}
        stroke="var(--accent)"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      <text
        x={hx1 + 8}
        y={(hy1 + hy2) / 2 + 3}
        textAnchor="start"
        fill="var(--text-primary)"
        fontSize="9.5"
        className="font-mono-tabular"
      >
        {heightLabel}
      </text>

      {/* Depth Guide */}
      <line
        x1={dx1}
        y1={dy1}
        x2={dx2}
        y2={dy2}
        stroke="var(--text-secondary)"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <text
        x={(dx1 + dx2) / 2 - 8}
        y={(dy1 + dy2) / 2 + 10}
        textAnchor="end"
        fill="var(--text-secondary)"
        fontSize="9"
        className="font-mono-tabular"
      >
        {depthLabel}
      </text>
    </svg>
  );
}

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
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium tracking-[0.06em] text-[var(--text-secondary)]">
            {t.publicView.modelsTitle}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)] font-mono-tabular">
            {format(t.publicView.showingModels, { shown: filteredPresets.length })}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.presetsPanel.searchPlaceholder}
            className="w-full bg-[var(--bg-input)]/70 border border-[var(--border-glass)] rounded-lg ps-8 pe-8 py-2 text-xs text-[var(--text-input)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-border)] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.presetsPanel.clearSearch}
              className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Category Segmented Bar (Also accessible on mobile/tablet) */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1 p-1 bg-[var(--bg-secondary)]/60 border border-[var(--border-glass)] rounded-lg">
          {CATEGORY_FILTERS.map((tab) => {
            const active = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectCategory(tab)}
                className={`flex-1 shrink-0 py-1.5 px-2 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {categoryLabels[tab]}
              </button>
            );
          })}
        </div>

        {/* Gallery Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {filteredPresets.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-[var(--text-secondary)] border border-dashed border-[var(--border-glass)] rounded-xl">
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
                  className={`group w-full text-start p-2.5 rounded-xl border transition-all duration-150 hover:-translate-y-0.5 ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)]/75 shadow-sm'
                      : 'border-[var(--border-glass)] bg-[var(--bg-card)]/65 hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]/80'
                  }`}
                >
                  <PresetThumbnail config={preset.config} />
                  <div className="mt-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-tabular text-[10px] text-[var(--accent)] shrink-0">
                          {preset.code}
                        </span>
                        <span className="font-luxury text-[15px] font-semibold leading-tight text-[var(--text-primary)] truncate">
                          {localized.name}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-[var(--text-secondary)]">
                        <span>{categoryLabels[preset.categoryGroup]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular dir-ltr">
                          {formatTripleCm(width, height, depth, unit, t.units)}
                        </span>
                      </div>
                    </div>
                    {active && (
                      <Check
                        className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                        strokeWidth={1.7}
                      />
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
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-[0.06em] text-[var(--text-secondary)]">
            {t.publicView.proportionGuide}
          </span>
          <button
            type="button"
            onClick={resetDimensions}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
          >
            <ResetOrbitIcon className="w-3 h-3" />
            <span>{t.publicView.resetSize}</span>
          </button>
        </div>

        {/* Live Architectural Proportion Wireframe */}
        <LiveProportionDiagram
          width={config.dimensions.width}
          height={config.dimensions.height}
          depth={config.dimensions.depth}
          widthLabel={fmt(config.dimensions.width)}
          heightLabel={fmt(config.dimensions.height)}
          depthLabel={fmt(config.dimensions.depth)}
        />

        {/* Unit Selector */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--bg-secondary)]/60 border border-[var(--border-glass)] rounded-lg">
          {units.map((u) => {
            const active = unit === u;
            return (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.units[u]}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 pt-3 border-t border-[var(--border-glass)]">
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
      </div>
    );
  }

  if (activeTab === 'scene') {
    const personModels: Array<{
      id: HumanModelId;
      label: string;
      Icon: typeof MaleScaleGlyph;
    }> = [
      { id: 'standing-male', label: t.publicView.personMale, Icon: MaleScaleGlyph },
      { id: 'standing-female', label: t.publicView.personFemale, Icon: FemaleScaleGlyph },
      { id: 'seated-adult', label: t.publicView.personSeated, Icon: SeatedScaleGlyph },
    ];

    const compassButtonClass = (id: HumanPositionPreset) => {
      const active = humanPositionPreset === id;
      return `py-1.5 px-2 text-[11px] font-medium rounded-lg border transition-colors truncate ${
        active
          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
          : 'border-[var(--border-glass)] bg-[var(--bg-card)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
      }`;
    };

    const roomFilters: Array<{ id: 'all' | EnvironmentCategory; label: string }> = [
      { id: 'all', label: t.publicView.roomAll },
      { id: 'residential-office', label: t.publicView.roomOffice },
      { id: 'commercial-retail', label: t.publicView.roomRetail },
    ];

    return (
      <div className="space-y-5">
        {/* Person Scale Section */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xs font-semibold tracking-[0.04em] text-[var(--text-primary)]">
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
            <div className="space-y-3.5">
              {/* Illustrated Person Glyph Cards */}
              <div className="grid grid-cols-3 gap-2">
                {personModels.map(({ id, label, Icon }) => {
                  const active = humanModel === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setHumanModel(id)}
                      className={`flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-xl border transition-all ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)]/80 text-[var(--accent)] font-semibold'
                          : 'border-[var(--border-glass)] bg-[var(--bg-card)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span className="text-[11px] truncate max-w-full">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Spatial Position Compass */}
              <div className="space-y-1.5">
                <span className="block text-[11px] text-[var(--text-secondary)]">
                  {t.publicView.personPosition}
                </span>
                <div className="grid grid-cols-3 grid-rows-3 gap-1.5 p-2 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-secondary)]/45 items-center">
                  <div />
                  <button
                    type="button"
                    onClick={() => setHumanPositionPreset('behind')}
                    className={compassButtonClass('behind')}
                  >
                    {t.publicView.posBehind}
                  </button>
                  <div />
                  <button
                    type="button"
                    onClick={() => setHumanPositionPreset('front-left')}
                    className={compassButtonClass('front-left')}
                  >
                    {t.publicView.posLeft}
                  </button>
                  <div className="h-7 rounded-sm border border-[var(--border-strong)] bg-[var(--accent)]/15 flex items-center justify-center">
                    <span className="w-5 h-1 rounded-full bg-[var(--accent)]/70" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setHumanPositionPreset('front-right')}
                    className={compassButtonClass('front-right')}
                  >
                    {t.publicView.posRight}
                  </button>
                  <div />
                  <button
                    type="button"
                    onClick={() => setHumanPositionPreset('front-center')}
                    className={compassButtonClass('front-center')}
                  >
                    {t.publicView.posFront}
                  </button>
                  <div />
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

        {/* Room Environment Section */}
        <section className="space-y-3 pt-4 border-t border-[var(--border-glass)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xs font-semibold tracking-[0.04em] text-[var(--text-primary)]">
              {t.publicView.roomTitle}
            </h2>
            <button
              type="button"
              onClick={() => applyEnvironmentPreset('studio-default')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-full border transition-colors whitespace-nowrap ${
                !environment.enabled
                  ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                  : 'border-[var(--border-glass)] bg-[var(--bg-card)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.publicView.simpleStudio}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--bg-secondary)]/60 border border-[var(--border-glass)] rounded-lg">
            {roomFilters.map((filter) => {
              const active = roomFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setRoomFilter(filter.id)}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors truncate ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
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
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-start transition-all ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)]/80'
                      : 'border-[var(--border-glass)] bg-[var(--bg-card)]/60 hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-medium text-[var(--text-primary)] truncate">
                      {name}
                    </span>
                    <span className="block mt-0.5 text-[10.5px] font-mono-tabular dir-ltr text-[var(--text-secondary)]">
                      {roomDims}
                    </span>
                  </div>
                  {active && (
                    <Check
                      className="w-4 h-4 text-[var(--accent)] shrink-0"
                      strokeWidth={1.7}
                    />
                  )}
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
      {/* Studio or Room Lighting with Live Color-Temperature Swatch Strips */}
      {environment.enabled ? (
        <section className="space-y-3.5">
          <h2 className="font-display text-xs font-semibold tracking-[0.04em] text-[var(--text-primary)]">
            {t.publicView.roomLightTitle}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {ROOM_LIGHT_PRESETS.map((presetId) => {
              const active = environment.lighting.preset === presetId;
              const def = ROOM_LIGHTING_PRESETS[presetId];
              const tint = kelvinToHex(def.colorTempK);
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => setRoomLightingPreset(presetId)}
                  className={`overflow-hidden rounded-xl border text-start transition-all ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)]/80'
                      : 'border-[var(--border-glass)] bg-[var(--bg-card)]/60 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div
                    className="h-5 w-full"
                    style={{
                      background: `linear-gradient(120deg, ${def.backgroundHex} 0%, ${tint} 100%)`,
                    }}
                  />
                  <div className="px-2.5 py-2 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-medium text-[var(--text-primary)] truncate">
                      {t.environmentPanel.lightingPresets[presetId] ?? presetId}
                    </span>
                    <span className="text-[9.5px] font-mono-tabular dir-ltr text-[var(--text-secondary)] shrink-0">
                      {def.colorTempK}K
                    </span>
                  </div>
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
          <h2 className="font-display text-xs font-semibold tracking-[0.04em] text-[var(--text-primary)]">
            {t.publicView.studioMoodTitle}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (studioTheme !== 'dark-gallery') toggleStudioTheme();
              }}
              className={`overflow-hidden rounded-xl border text-start transition-all ${
                studioTheme === 'dark-gallery'
                  ? 'border-[var(--accent-border)] ring-1 ring-[var(--accent-border)]/40'
                  : 'border-[var(--border-glass)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div
                className="h-10 w-full"
                style={{
                  background:
                    'radial-gradient(circle at 60% 30%, #3a3f46 0%, #14171b 80%)',
                }}
              />
              <div className="px-2.5 py-2 bg-[var(--bg-card)]/75 text-xs font-medium text-[var(--text-primary)] truncate">
                {t.publicView.darkGallery}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                if (studioTheme !== 'warm-showroom') toggleStudioTheme();
              }}
              className={`overflow-hidden rounded-xl border text-start transition-all ${
                studioTheme === 'warm-showroom'
                  ? 'border-[var(--accent-border)] ring-1 ring-[var(--accent-border)]/40'
                  : 'border-[var(--border-glass)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div
                className="h-10 w-full"
                style={{
                  background:
                    'radial-gradient(circle at 60% 30%, #f5ece0 0%, #cbb8a2 85%)',
                }}
              />
              <div className="px-2.5 py-2 bg-[var(--bg-card)]/75 text-xs font-medium text-[var(--text-primary)] truncate">
                {t.publicView.warmShowroom}
              </div>
            </button>
          </div>
        </section>
      )}

      {/* Counter Integrated LED Lighting */}
      <section className="space-y-3.5 pt-4 border-t border-[var(--border-glass)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xs font-semibold tracking-[0.04em] text-[var(--text-primary)]">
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
            <div className="grid grid-cols-3 gap-2">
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
                    className={`overflow-hidden rounded-xl border text-center transition-all ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)]/75'
                        : 'border-[var(--border-glass)] bg-[var(--bg-card)]/60 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div
                      className="h-3 w-full"
                      style={{ backgroundColor: temp.color }}
                    />
                    <span className="block py-2 px-1 text-[11px] font-medium text-[var(--text-primary)] truncate">
                      {temp.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 px-1">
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
                    className={`w-7 h-7 rounded-full transition-all hover:scale-110 ${
                      active
                        ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-sidebar)] scale-105'
                        : 'opacity-85 hover:opacity-100'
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
