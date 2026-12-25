import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  Building2,
  Camera,
  Copy,
  DoorOpen,
  Eye,
  EyeOff,
  Focus,
  Layers,
  Maximize2,
  Move,
  Paintbrush,
  Palette,
  Plus,
  RotateCcw,
  Ruler,
  Search,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { Slider as SliderField } from '@/src/components/ui/Slider';
import { ENVIRONMENT_PRESETS } from '@/src/data/environmentPresets';

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-1 lg:py-0.5">
      <span className="text-xs font-medium text-[var(--text-primary)] truncate">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 lg:w-9 lg:h-5 rounded-full transition-colors p-0.5 shrink-0 ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
        }`}
      >
        <span
          className={`block w-5 h-5 lg:w-4 lg:h-4 rounded-full bg-[var(--bg-sidebar)] transition-transform ${
            checked
              ? 'ltr:translate-x-5 rtl:-translate-x-5 lg:ltr:translate-x-4 lg:rtl:-translate-x-4'
              : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}
import { useTranslation } from '@/src/i18n/useTranslation';
import { checkFurnitureRoomFit } from '@/src/lib/environment/roomMath';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { CameraPreset } from '@/src/types/configurator';
import {
  CeilingStyleId,
  EnvironmentCategory,
  EnvironmentPanelSection,
  FloorMaterialId,
  InteriorObjectType,
  InteriorStyleId,
  OpeningType,
  RoomLightingPreset,
  WallMaterialId,
  WallSide,
} from '@/src/types/environment';

const INTERIOR_STYLE_IDS: InteriorStyleId[] = [
  'minimalist',
  'modern',
  'luxury',
  'industrial',
  'scandinavian',
  'contemporary',
  'classic',
  'corporate',
  'boutique-retail',
];

const WALL_MATERIALS: WallMaterialId[] = [
  'painted-drywall',
  'architectural-concrete',
  'exposed-brick',
  'decorative-panels',
  'wood-slats',
  'marble-stone',
  'textured-wallpaper',
  'glass-partition-wall',
];

const FLOOR_MATERIALS: FloorMaterialId[] = [
  'polished-concrete',
  'natural-wood',
  'oak-flooring',
  'marble-floor',
  'ceramic-tiles',
  'porcelain-tiles',
  'woven-carpet',
  'dark-stone',
];

const CEILING_STYLES: CeilingStyleId[] = [
  'standard',
  'false-ceiling',
  'exposed-industrial',
  'decorative-panels',
  'recessed-lighting',
  'track-lighting',
];

const LIGHTING_PRESETS: RoomLightingPreset[] = [
  'natural-daylight',
  'warm-interior',
  'neutral-office',
  'cool-commercial',
  'evening',
  'mixed',
];

const INTERIOR_OBJECT_TYPES: InteriorObjectType[] = [
  'office-chair',
  'sofa',
  'coffee-table',
  'shelf',
  'cabinet',
  'display-stand',
  'retail-shelving',
  'plant',
  'decor-object',
  'pendant-light',
  'floor-lamp',
  'wall-light',
  'rug',
  'reception-accessory',
];

const OPENING_TYPES: OpeningType[] = [
  'window',
  'door',
  'glass-partition',
  'storefront-glass',
];

const WALL_SIDES: WallSide[] = ['back', 'left', 'right', 'front'];

export function EnvironmentPanel() {
  const config = useConfiguratorStore((s) => s.config);
  const environment = useConfiguratorStore((s) => s.environment);
  const selectedEnvObjectId = useConfiguratorStore((s) => s.selectedEnvObjectId);
  const cameraPreset = useConfiguratorStore((s) => s.cameraPreset);
  const cameraFramingMode = useConfiguratorStore((s) => s.cameraFramingMode);

  const setEnvironmentEnabled = useConfiguratorStore((s) => s.setEnvironmentEnabled);
  const applyEnvironmentPreset = useConfiguratorStore((s) => s.applyEnvironmentPreset);
  const applyInteriorStyle = useConfiguratorStore((s) => s.applyInteriorStyle);
  const updateEnvironment = useConfiguratorStore((s) => s.updateEnvironment);
  const setRoomLightingPreset = useConfiguratorStore((s) => s.setRoomLightingPreset);
  const resetEnvironmentToPreset = useConfiguratorStore(
    (s) => s.resetEnvironmentToPreset
  );
  const setFurniturePlacement = useConfiguratorStore((s) => s.setFurniturePlacement);
  const centerFurnitureInRoom = useConfiguratorStore((s) => s.centerFurnitureInRoom);
  const snapFurnitureToRoomWall = useConfiguratorStore((s) => s.snapFurnitureToRoomWall);
  const resetFurniturePlacement = useConfiguratorStore((s) => s.resetFurniturePlacement);
  const addEnvironmentOpening = useConfiguratorStore((s) => s.addEnvironmentOpening);
  const updateEnvironmentOpening = useConfiguratorStore(
    (s) => s.updateEnvironmentOpening
  );
  const removeEnvironmentOpening = useConfiguratorStore(
    (s) => s.removeEnvironmentOpening
  );
  const addEnvironmentObject = useConfiguratorStore((s) => s.addEnvironmentObject);
  const updateEnvironmentObject = useConfiguratorStore((s) => s.updateEnvironmentObject);
  const duplicateEnvironmentObject = useConfiguratorStore(
    (s) => s.duplicateEnvironmentObject
  );
  const removeEnvironmentObject = useConfiguratorStore((s) => s.removeEnvironmentObject);
  const selectEnvironmentObject = useConfiguratorStore((s) => s.selectEnvironmentObject);
  const triggerCameraPreset = useConfiguratorStore((s) => s.triggerCameraPreset);
  const fitEntireScene = useConfiguratorStore((s) => s.fitEntireScene);
  const focusFurnitureOnly = useConfiguratorStore((s) => s.focusFurnitureOnly);

  const { t, format } = useTranslation();
  const ep = t.environmentPanel;

  const [activeSub, setActiveSub] = useState<EnvironmentPanelSection>('presets');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EnvironmentCategory>(
    'all'
  );

  const fitResult = useMemo(
    () => checkFurnitureRoomFit(config, environment),
    [config, environment]
  );

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ENVIRONMENT_PRESETS.filter((preset) => {
      if (categoryFilter !== 'all' && preset.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const localizedName = (ep.presetNames[preset.id] ?? preset.id).toLowerCase();
      return (
        localizedName.includes(q) ||
        preset.id.toLowerCase().includes(q) ||
        preset.config.style.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, categoryFilter, ep.presetNames]);

  const selectedObj = useMemo(
    () => environment.objects.find((o) => o.id === selectedEnvObjectId) ?? null,
    [environment.objects, selectedEnvObjectId]
  );

  const SUB_SECTIONS: Array<{
    id: EnvironmentPanelSection;
    label: string;
    Icon: typeof Building2;
  }> = [
    { id: 'presets', label: ep.subPresets, Icon: Building2 },
    { id: 'dimensions', label: ep.subDimensions, Icon: Ruler },
    { id: 'architecture', label: ep.subArchitecture, Icon: DoorOpen },
    { id: 'style', label: ep.subStyle, Icon: Sparkles },
    { id: 'surfaces', label: ep.subSurfaces, Icon: Paintbrush },
    { id: 'lighting', label: ep.subLighting, Icon: Sun },
    { id: 'objects', label: ep.subObjects, Icon: Armchair },
    { id: 'placement', label: ep.subPlacement, Icon: Move },
    { id: 'camera', label: ep.subCamera, Icon: Camera },
  ];

  const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
    { id: 'perspective', label: t.toolbar.perspective3D },
    { id: 'front', label: t.toolbar.front },
    { id: 'side', label: t.toolbar.side },
    { id: 'top', label: t.toolbar.top },
    { id: 'three-quarter', label: ep.camThreeQuarter },
    { id: 'room-overview', label: ep.camRoomOverview },
  ];

  return (
    <div className="space-y-3.5">
      {/* Studio Default vs Room Environment Mode Switch */}
      <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
              {environment.enabled
                ? ep.presetNames[environment.presetId] ?? environment.presetId
                : ep.studioDefault}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {environment.enabled
                ? `${(environment.dimensions.widthMm / 1000).toFixed(1)} × ${(environment.dimensions.lengthMm / 1000).toFixed(1)} × ${(environment.dimensions.ceilingHeightMm / 1000).toFixed(1)} ${t.units.m}`
                : ep.studioDefaultDesc}
            </div>
          </div>
          {environment.enabled && (
            <button
              type="button"
              onClick={resetEnvironmentToPreset}
              title={ep.resetRoom}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{ep.resetRoomShort}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setEnvironmentEnabled(false)}
            className={`py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
              !environment.enabled
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
            }`}
          >
            {ep.studioDefault}
          </button>
          <button
            type="button"
            onClick={() => setEnvironmentEnabled(true)}
            className={`py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
              environment.enabled
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
            }`}
          >
            {ep.roomEnvironment}
          </button>
        </div>
      </div>

      {/* Room Fit Warning (when active room is smaller than furniture) */}
      {environment.enabled && !fitResult.fits && (
        <div className="flex items-start gap-2 p-2.5 rounded border border-amber-500/40 bg-amber-500/10 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 min-w-0">
            <div className="font-semibold text-[11px]">{ep.roomFitWarningTitle}</div>
            <p className="text-[11px] leading-snug opacity-90">
              {fitResult.overflowWidthMm > 0 ||
              fitResult.overflowLengthMm > 0 ||
              fitResult.overflowHeightMm > 0
                ? format(ep.roomFitOverflowDesc, {
                    w: fitResult.footprintWidthMm,
                    d: fitResult.footprintDepthMm,
                    h: fitResult.furnitureHeightMm,
                  })
                : ep.roomFitBoundaryDesc}
            </p>
          </div>
        </div>
      )}

      {/* 9-Subsection Horizontal Tab Strip */}
      <div className="grid grid-cols-3 gap-1">
        {SUB_SECTIONS.map(({ id, label, Icon }) => {
          const active = activeSub === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSub(id)}
              className={`flex items-center gap-1.5 px-2 py-1.5 text-[11px] rounded border transition-colors min-w-0 ${
                active
                  ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)] font-semibold'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================ */}
      {/* 1. ENVIRONMENT PRESETS                                           */}
      {/* ================================================================ */}
      {activeSub === 'presets' && (
        <div className="space-y-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ep.searchPlaceholder}
              className="w-full ps-8 pe-3 py-1.5 text-xs bg-[var(--bg-input)] border border-[var(--border-input)] rounded text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'all', label: ep.catAll },
                { id: 'residential-office', label: ep.catResidentialOffice },
                { id: 'commercial-retail', label: ep.catCommercialRetail },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`py-1.5 px-1.5 text-[11px] rounded border truncate transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Studio Default Quick Card */}
          <button
            type="button"
            onClick={() => applyEnvironmentPreset('studio-default')}
            className={`w-full text-start p-2.5 rounded border transition-colors ${
              !environment.enabled
                ? 'bg-[var(--bg-active)] border-[var(--accent-border)]'
                : 'bg-[var(--bg-card)] border-[var(--border-card)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {ep.studioDefault}
              </span>
              <span className="text-[10px] font-mono-tabular text-[var(--text-muted)]">
                {ep.defaultTag}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              {ep.studioDefaultDesc}
            </p>
          </button>

          {/* 20 Room & Store Presets */}
          <div className="space-y-1.5 max-h-[340px] overflow-y-auto pe-0.5">
            {filteredPresets.map((preset) => {
              const active =
                environment.enabled && environment.presetId === preset.id;
              const dims = preset.config.dimensions;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyEnvironmentPreset(preset.id)}
                  className={`w-full text-start p-2.5 rounded border transition-colors ${
                    active
                      ? 'bg-[var(--bg-active)] border-[var(--accent-border)]'
                      : 'bg-[var(--bg-card)] border-[var(--border-card)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {ep.presetNames[preset.id] ?? preset.id}
                    </span>
                    <span className="text-[10px] font-mono-tabular text-[var(--accent)] shrink-0 dir-ltr">
                      {(dims.widthMm / 1000).toFixed(1)}×{(dims.lengthMm / 1000).toFixed(1)}m
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1 text-[10.5px] text-[var(--text-secondary)]">
                    <span className="truncate">
                      {ep.styles[preset.config.style]} ·{' '}
                      {ep.floorMaterials[preset.config.floor.material]}
                    </span>
                    <span className="shrink-0 text-[var(--text-muted)]">
                      {preset.config.objects.length} {ep.objectsUnit}
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredPresets.length === 0 && (
              <div className="text-center py-5 text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded">
                {ep.noPresetsFound}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 2. ROOM DIMENSIONS & CUTAWAY WALLS                               */}
      {/* ================================================================ */}
      {activeSub === 'dimensions' && (
        <div className="space-y-3">
          {!environment.enabled && (
            <button
              type="button"
              onClick={() => setEnvironmentEnabled(true)}
              className="w-full py-2 text-xs font-semibold rounded bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              {ep.enableRoomPrompt}
            </button>
          )}

          <SliderField
            label={ep.roomWidth}
            value={environment.dimensions.widthMm}
            min={2400}
            max={16000}
            step={100}
            unit={t.units.mm}
            onChange={(val) =>
              updateEnvironment((d) => {
                d.dimensions.widthMm = val;
                return d;
              })
            }
          />
          <SliderField
            label={ep.roomLength}
            value={environment.dimensions.lengthMm}
            min={2400}
            max={16000}
            step={100}
            unit={t.units.mm}
            onChange={(val) =>
              updateEnvironment((d) => {
                d.dimensions.lengthMm = val;
                return d;
              })
            }
          />
          <SliderField
            label={ep.ceilingHeight}
            value={environment.dimensions.ceilingHeightMm}
            min={2400}
            max={6500}
            step={50}
            unit={t.units.mm}
            onChange={(val) =>
              updateEnvironment((d) => {
                d.dimensions.ceilingHeightMm = val;
                return d;
              })
            }
          />
          <SliderField
            label={ep.wallThickness}
            value={environment.dimensions.wallThicknessMm}
            min={80}
            max={350}
            step={10}
            unit={t.units.mm}
            onChange={(val) =>
              updateEnvironment((d) => {
                d.dimensions.wallThicknessMm = val;
                return d;
              })
            }
          />

          <ToggleField
            label={ep.syncFloorToRoom}
            checked={environment.dimensions.syncFloorToRoom}
            onChange={(checked) =>
              updateEnvironment((d) => {
                d.dimensions.syncFloorToRoom = checked;
                return d;
              })
            }
          />

          {!environment.dimensions.syncFloorToRoom && (
            <div className="space-y-2.5 ps-2 border-s border-[var(--border-default)]">
              <SliderField
                label={ep.floorWidth}
                value={environment.dimensions.floorWidthMm}
                min={2600}
                max={20000}
                step={100}
                unit={t.units.mm}
                onChange={(val) =>
                  updateEnvironment((d) => {
                    d.dimensions.floorWidthMm = val;
                    return d;
                  })
                }
              />
              <SliderField
                label={ep.floorLength}
                value={environment.dimensions.floorLengthMm}
                min={2600}
                max={20000}
                step={100}
                unit={t.units.mm}
                onChange={(val) =>
                  updateEnvironment((d) => {
                    d.dimensions.floorLengthMm = val;
                    return d;
                  })
                }
              />
            </div>
          )}

          {/* Open / Cutaway Wall Visibility Toggles */}
          <div className="pt-2 border-t border-[var(--border-default)] space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.openWallsTitle}
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(['front', 'back', 'left', 'right', 'ceiling'] as const).map(
                (side) => {
                  const isOpen = environment.openWalls[side];
                  return (
                    <button
                      key={side}
                      type="button"
                      onClick={() =>
                        updateEnvironment((d) => {
                          d.openWalls[side] = !d.openWalls[side];
                          return d;
                        })
                      }
                      className={`py-1.5 px-1 text-[10.5px] font-medium rounded border truncate transition-colors ${
                        isOpen
                          ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)]'
                          : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)]'
                      }`}
                    >
                      {ep.wallNames[side]}
                    </button>
                  );
                }
              )}
            </div>
            <p className="text-[10.5px] text-[var(--text-muted)]">
              {ep.openWallsHint}
            </p>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 3. ARCHITECTURE (CEILING & DOORS/WINDOWS/PARTITIONS)             */}
      {/* ================================================================ */}
      {activeSub === 'architecture' && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.ceilingStyle}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CEILING_STYLES.map((cStyle) => {
                const active = environment.ceiling.style === cStyle;
                return (
                  <button
                    key={cStyle}
                    type="button"
                    onClick={() =>
                      updateEnvironment((d) => {
                        d.ceiling.style = cStyle;
                        return d;
                      })
                    }
                    className={`py-1.5 px-2 text-[11px] text-start rounded border truncate transition-colors ${
                      active
                        ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)] font-semibold'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {ep.ceilingStyles[cStyle]}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{ep.ceilingColor}</span>
                <input
                  type="color"
                  value={environment.ceiling.color}
                  onChange={(e) =>
                    updateEnvironment((d) => {
                      d.ceiling.color = e.target.value;
                      return d;
                    })
                  }
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                />
              </label>
              <label className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{ep.ceilingAccent}</span>
                <input
                  type="color"
                  value={environment.ceiling.accentColor}
                  onChange={(e) =>
                    updateEnvironment((d) => {
                      d.ceiling.accentColor = e.target.value;
                      return d;
                    })
                  }
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                />
              </label>
            </div>
          </div>

          {/* Openings List */}
          <div className="pt-2 border-t border-[var(--border-default)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {ep.openingsTitle}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {OPENING_TYPES.map((opType) => (
                <button
                  key={opType}
                  type="button"
                  onClick={() =>
                    addEnvironmentOpening({
                      type: opType,
                      wall: 'left',
                      offsetMm: 0,
                      widthMm:
                        opType === 'door'
                          ? 950
                          : opType === 'storefront-glass'
                          ? 3400
                          : 2200,
                      heightMm:
                        opType === 'door'
                          ? 2200
                          : opType === 'window'
                          ? 1800
                          : 2600,
                      sillHeightMm: opType === 'window' ? 750 : 0,
                      frameColor: '#24282E',
                    })
                  }
                  className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-border)] transition-colors"
                >
                  <Plus className="w-3 h-3 text-[var(--accent)] shrink-0" />
                  <span className="truncate">{ep.openingTypes[opType]}</span>
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[250px] overflow-y-auto pe-0.5">
              {environment.openings.map((op) => (
                <div
                  key={op.id}
                  className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {ep.openingTypes[op.type]}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEnvironmentOpening(op.id)}
                      aria-label={ep.removeOpening}
                      className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    {WALL_SIDES.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          updateEnvironmentOpening(op.id, { wall: w })
                        }
                        className={`py-1 text-[10.5px] rounded border ${
                          op.wall === w
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                            : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)]'
                        }`}
                      >
                        {ep.wallNames[w]}
                      </button>
                    ))}
                  </div>

                  <SliderField
                    label={ep.openingWidth}
                    value={op.widthMm}
                    min={500}
                    max={6000}
                    step={50}
                    unit={t.units.mm}
                    onChange={(val) =>
                      updateEnvironmentOpening(op.id, { widthMm: val })
                    }
                  />
                  <SliderField
                    label={ep.openingHeight}
                    value={op.heightMm}
                    min={800}
                    max={4000}
                    step={50}
                    unit={t.units.mm}
                    onChange={(val) =>
                      updateEnvironmentOpening(op.id, { heightMm: val })
                    }
                  />
                  <SliderField
                    label={ep.openingOffset}
                    value={op.offsetMm}
                    min={-4000}
                    max={4000}
                    step={50}
                    unit={t.units.mm}
                    onChange={(val) =>
                      updateEnvironmentOpening(op.id, { offsetMm: val })
                    }
                  />
                  {op.type === 'window' && (
                    <SliderField
                      label={ep.sillHeight}
                      value={op.sillHeightMm}
                      min={0}
                      max={1600}
                      step={50}
                      unit={t.units.mm}
                      onChange={(val) =>
                        updateEnvironmentOpening(op.id, { sillHeightMm: val })
                      }
                    />
                  )}
                </div>
              ))}
              {environment.openings.length === 0 && (
                <p className="text-[11px] text-[var(--text-muted)] text-center py-2">
                  {ep.noOpenings}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 4. INTERIOR STYLE                                                */}
      {/* ================================================================ */}
      {activeSub === 'style' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            {ep.styleNote}
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            {INTERIOR_STYLE_IDS.map((styleId) => {
              const active = environment.style === styleId;
              return (
                <button
                  key={styleId}
                  type="button"
                  onClick={() => applyInteriorStyle(styleId)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded border text-start transition-colors ${
                    active
                      ? 'bg-[var(--bg-active)] border-[var(--accent-border)] text-[var(--accent)] font-semibold'
                      : 'bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <span className="text-xs">{ep.styles[styleId]}</span>
                  <Palette className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 5. FLOORING & WALLS                                              */}
      {/* ================================================================ */}
      {activeSub === 'surfaces' && (
        <div className="space-y-3.5">
          {/* Walls */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.wallFinish}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {WALL_MATERIALS.map((mat) => {
                const active = environment.walls.material === mat;
                return (
                  <button
                    key={mat}
                    type="button"
                    onClick={() =>
                      updateEnvironment((d) => {
                        d.walls.material = mat;
                        return d;
                      })
                    }
                    className={`py-1.5 px-2 text-[11px] text-start rounded border truncate transition-colors ${
                      active
                        ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)] font-semibold'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {ep.wallMaterials[mat]}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{ep.wallColor}</span>
                <input
                  type="color"
                  value={environment.walls.color}
                  onChange={(e) =>
                    updateEnvironment((d) => {
                      d.walls.color = e.target.value;
                      return d;
                    })
                  }
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                />
              </label>
              <label className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{ep.accentWallColor}</span>
                <input
                  type="color"
                  value={environment.walls.accentWallColor}
                  onChange={(e) =>
                    updateEnvironment((d) => {
                      d.walls.accentWallColor = e.target.value;
                      return d;
                    })
                  }
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--text-secondary)]">
                {ep.accentWallSide}
              </span>
              <div className="grid grid-cols-4 gap-1">
                {WALL_SIDES.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() =>
                      updateEnvironment((d) => {
                        d.walls.accentWall = w;
                        return d;
                      })
                    }
                    className={`px-2 py-1 text-[10.5px] rounded border ${
                      environment.walls.accentWall === w
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)]'
                    }`}
                  >
                    {ep.wallNames[w]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Floor */}
          <div className="pt-2.5 border-t border-[var(--border-default)] space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.floorFinish}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FLOOR_MATERIALS.map((mat) => {
                const active = environment.floor.material === mat;
                return (
                  <button
                    key={mat}
                    type="button"
                    onClick={() =>
                      updateEnvironment((d) => {
                        d.floor.material = mat;
                        return d;
                      })
                    }
                    className={`py-1.5 px-2 text-[11px] text-start rounded border truncate transition-colors ${
                      active
                        ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)] font-semibold'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {ep.floorMaterials[mat]}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{ep.floorColor}</span>
                <input
                  type="color"
                  value={environment.floor.color}
                  onChange={(e) =>
                    updateEnvironment((d) => {
                      d.floor.color = e.target.value;
                      return d;
                    })
                  }
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                />
              </label>
              <label className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{ep.skirtingColor}</span>
                <input
                  type="color"
                  value={environment.walls.baseSkirtingColor}
                  onChange={(e) =>
                    updateEnvironment((d) => {
                      d.walls.baseSkirtingColor = e.target.value;
                      return d;
                    })
                  }
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                />
              </label>
            </div>

            <SliderField
              label={ep.tilePlankScale}
              value={environment.floor.tileSizeCm}
              min={30}
              max={200}
              step={5}
              unit={t.units.cm}
              onChange={(val) =>
                updateEnvironment((d) => {
                  d.floor.tileSizeCm = val;
                  return d;
                })
              }
            />
            <SliderField
              label={ep.floorRoughness}
              value={Math.round(environment.floor.roughness * 100)}
              min={10}
              max={95}
              step={5}
              unit="%"
              onChange={(val) =>
                updateEnvironment((d) => {
                  d.floor.roughness = val / 100;
                  return d;
                })
              }
            />
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 6. LIGHTING                                                      */}
      {/* ================================================================ */}
      {activeSub === 'lighting' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {LIGHTING_PRESETS.map((lp) => {
              const active = environment.lighting.preset === lp;
              return (
                <button
                  key={lp}
                  type="button"
                  onClick={() => setRoomLightingPreset(lp)}
                  className={`py-1.5 px-2 text-[11px] text-start rounded border truncate transition-colors ${
                    active
                      ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)] font-semibold'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {ep.lightingPresets[lp]}
                </button>
              );
            })}
          </div>

          <SliderField
            label={ep.lightIntensity}
            value={Math.round(environment.lighting.intensity * 100)}
            min={30}
            max={200}
            step={5}
            unit="%"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.intensity = val / 100;
                return d;
              })
            }
          />
          <SliderField
            label={ep.colorTemp}
            value={environment.lighting.colorTempK}
            min={2400}
            max={7000}
            step={100}
            unit="K"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.colorTempK = val;
                return d;
              })
            }
          />
          <SliderField
            label={ep.sunIntensity}
            value={Math.round(environment.lighting.sunIntensity * 100)}
            min={0}
            max={260}
            step={5}
            unit="%"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.sunIntensity = val / 100;
                return d;
              })
            }
          />
          <SliderField
            label={ep.sunAzimuth}
            value={environment.lighting.sunAzimuthDeg}
            min={-180}
            max={180}
            step={5}
            unit="°"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.sunAzimuthDeg = val;
                return d;
              })
            }
          />
          <SliderField
            label={ep.sunElevation}
            value={environment.lighting.sunElevationDeg}
            min={10}
            max={85}
            step={2}
            unit="°"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.sunElevationDeg = val;
                return d;
              })
            }
          />
          <SliderField
            label={ep.ambientIllumination}
            value={Math.round(environment.lighting.ambientIntensity * 100)}
            min={10}
            max={120}
            step={5}
            unit="%"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.ambientIntensity = val / 100;
                return d;
              })
            }
          />
          <SliderField
            label={ep.shadowSoftness}
            value={Math.round(environment.lighting.shadowSoftness * 10)}
            min={10}
            max={50}
            step={2}
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.shadowSoftness = val / 10;
                return d;
              })
            }
          />
          <SliderField
            label={ep.exposure}
            value={Math.round(environment.lighting.exposure * 100)}
            min={65}
            max={145}
            step={2}
            unit="%"
            onChange={(val) =>
              updateEnvironment((d) => {
                d.lighting.exposure = val / 100;
                return d;
              })
            }
          />
        </div>
      )}

      {/* ================================================================ */}
      {/* 7. INTERIOR OBJECTS                                              */}
      {/* ================================================================ */}
      {activeSub === 'objects' && (
        <div className="space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {ep.addInteriorObject}
          </div>
          <div className="grid grid-cols-2 gap-1.5 max-h-[170px] overflow-y-auto pe-0.5">
            {INTERIOR_OBJECT_TYPES.map((objType) => {
              const label = ep.objectTypes[objType];
              return (
                <button
                  key={objType}
                  type="button"
                  onClick={() => addEnvironmentObject(objType, label)}
                  className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-border)] transition-colors text-start"
                >
                  <Plus className="w-3 h-3 text-[var(--accent)] shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[var(--border-default)] space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.sceneObjectsList} ({environment.objects.length})
            </div>

            <div className="space-y-1 max-h-[160px] overflow-y-auto pe-0.5">
              {environment.objects.map((item) => {
                const selected = item.id === selectedEnvObjectId;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded border text-xs transition-colors ${
                      selected
                        ? 'bg-[var(--bg-active)] border-[var(--accent-border)]'
                        : 'bg-[var(--bg-card)] border-[var(--border-card)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectEnvironmentObject(item.id)}
                      className="flex-1 min-w-0 text-start truncate font-medium text-[var(--text-primary)]"
                    >
                      {item.name}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateEnvironmentObject(item.id, {
                            visible: !item.visible,
                          })
                        }
                        aria-label={item.visible ? ep.hideObject : ep.showObject}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        {item.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateEnvironmentObject(item.id)}
                        aria-label={ep.duplicateObject}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEnvironmentObject(item.id)}
                        aria-label={ep.removeObject}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {environment.objects.length === 0 && (
                <p className="text-[11px] text-[var(--text-muted)] text-center py-2">
                  {ep.noObjects}
                </p>
              )}
            </div>

            {selectedObj && (
              <div className="p-2.5 rounded border border-[var(--accent-border)] bg-[var(--bg-secondary)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--accent)] truncate">
                    {selectedObj.name}
                  </span>
                  <input
                    type="color"
                    value={selectedObj.color ?? '#88837B'}
                    onChange={(e) =>
                      updateEnvironmentObject(selectedObj.id, {
                        color: e.target.value,
                      })
                    }
                    className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                  />
                </div>
                <SliderField
                  label={ep.posX}
                  value={selectedObj.xMm}
                  min={-Math.round(environment.dimensions.widthMm / 2)}
                  max={Math.round(environment.dimensions.widthMm / 2)}
                  step={50}
                  unit={t.units.mm}
                  onChange={(val) =>
                    updateEnvironmentObject(selectedObj.id, { xMm: val })
                  }
                />
                <SliderField
                  label={ep.posZ}
                  value={selectedObj.zMm}
                  min={-Math.round(environment.dimensions.lengthMm / 2)}
                  max={Math.round(environment.dimensions.lengthMm / 2)}
                  step={50}
                  unit={t.units.mm}
                  onChange={(val) =>
                    updateEnvironmentObject(selectedObj.id, { zMm: val })
                  }
                />
                <SliderField
                  label={ep.rotationY}
                  value={selectedObj.rotationYDeg}
                  min={-180}
                  max={180}
                  step={5}
                  unit="°"
                  onChange={(val) =>
                    updateEnvironmentObject(selectedObj.id, {
                      rotationYDeg: val,
                    })
                  }
                />
                <SliderField
                  label={ep.objectScale}
                  value={Math.round(selectedObj.scale * 100)}
                  min={60}
                  max={160}
                  step={5}
                  unit="%"
                  onChange={(val) =>
                    updateEnvironmentObject(selectedObj.id, { scale: val / 100 })
                  }
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 8. FURNITURE POSITION INSIDE ROOM                                */}
      {/* ================================================================ */}
      {activeSub === 'placement' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={centerFurnitureInRoom}
              className="py-1.5 px-2 text-[11px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-border)] transition-colors"
            >
              {ep.centerInRoom}
            </button>
            <button
              type="button"
              onClick={resetFurniturePlacement}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{ep.resetPlacement}</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {WALL_SIDES.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => snapFurnitureToRoomWall(w)}
                className="py-1.5 px-1 text-[10.5px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-border)] truncate"
              >
                {ep.wallNames[w]}
              </button>
            ))}
          </div>

          <SliderField
            label={ep.posX}
            value={environment.furniturePlacement.xMm}
            min={-Math.round(environment.dimensions.widthMm / 2)}
            max={Math.round(environment.dimensions.widthMm / 2)}
            step={50}
            unit={t.units.mm}
            onChange={(val) => setFurniturePlacement({ xMm: val }, true)}
          />
          <SliderField
            label={ep.posZ}
            value={environment.furniturePlacement.zMm}
            min={-Math.round(environment.dimensions.lengthMm / 2)}
            max={Math.round(environment.dimensions.lengthMm / 2)}
            step={50}
            unit={t.units.mm}
            onChange={(val) => setFurniturePlacement({ zMm: val }, true)}
          />
          <SliderField
            label={ep.rotationY}
            value={environment.furniturePlacement.rotationYDeg}
            min={-180}
            max={180}
            step={5}
            unit="°"
            onChange={(val) => setFurniturePlacement({ rotationYDeg: val }, false)}
          />

          <div className="pt-2 border-t border-[var(--border-default)] space-y-2">
            <ToggleField
              label={ep.showFloorGrid}
              checked={environment.furniturePlacement.showFloorGrid}
              onChange={(checked) =>
                setFurniturePlacement({ showFloorGrid: checked }, false)
              }
            />
            <ToggleField
              label={ep.showRoomGuides}
              checked={environment.furniturePlacement.showRoomGuides}
              onChange={(checked) =>
                setFurniturePlacement({ showRoomGuides: checked }, false)
              }
            />
          </div>

          {/* Live Clearance Summary */}
          <div className="p-2 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-tabular">
            <div className="text-[var(--text-secondary)]">
              {ep.wallNames.left}:{' '}
              <span className="text-[var(--text-primary)] dir-ltr">
                {fitResult.clearancesMm.left} {t.units.mm}
              </span>
            </div>
            <div className="text-[var(--text-secondary)]">
              {ep.wallNames.right}:{' '}
              <span className="text-[var(--text-primary)] dir-ltr">
                {fitResult.clearancesMm.right} {t.units.mm}
              </span>
            </div>
            <div className="text-[var(--text-secondary)]">
              {ep.wallNames.back}:{' '}
              <span className="text-[var(--text-primary)] dir-ltr">
                {fitResult.clearancesMm.back} {t.units.mm}
              </span>
            </div>
            <div className="text-[var(--text-secondary)]">
              {ep.wallNames.front}:{' '}
              <span className="text-[var(--text-primary)] dir-ltr">
                {fitResult.clearancesMm.front} {t.units.mm}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 9. CAMERA & FRAMING MODES                                        */}
      {/* ================================================================ */}
      {activeSub === 'camera' && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.framingModeLabel}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={focusFurnitureOnly}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 text-[11px] font-medium rounded border transition-colors ${
                  cameraFramingMode === 'furniture'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Focus className="w-3.5 h-3.5" />
                <span className="truncate">{ep.focusOnFurniture}</span>
              </button>
              <button
                type="button"
                onClick={fitEntireScene}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 text-[11px] font-medium rounded border transition-colors ${
                  cameraFramingMode === 'scene'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="truncate">{ep.showEntireRoom}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[var(--border-default)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {ep.cameraPresetsLabel}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CAMERA_OPTIONS.map((cam) => {
                const active = cameraPreset === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => triggerCameraPreset(cam.id)}
                    className={`py-2 px-2 text-[11px] font-medium rounded border transition-colors ${
                      active
                        ? 'bg-[var(--bg-active)] text-[var(--accent)] border-[var(--accent-border)] font-semibold'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              triggerCameraPreset(
                environment.enabled ? 'room-overview' : 'perspective'
              )
            }
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-border)] transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{t.toolbar.resetCamera}</span>
          </button>
        </div>
      )}
    </div>
  );
}
