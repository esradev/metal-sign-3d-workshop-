import { FurnitureScene } from '@/src/components/three/FurnitureScene';
import { FURNITURE_PRESETS } from '@/src/data/presets';
import { useTranslation } from '@/src/i18n/useTranslation';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { CameraPreset } from '@/src/types/configurator';
import { PresetCategoryFilter } from '@/src/types/furniture';
import {
  CaliperIcon,
  CubeOrbitIcon,
  ElevationFrontIcon,
  ElevationSideIcon,
  ResetOrbitIcon,
  SpatialRoomIcon,
  StepChevronIcon,
} from './LuxuryIcons';

interface PublicViewportProps {
  panelOpen?: boolean;
  onModelChange?: (presetId: string) => void;
}

export function PublicViewport({ panelOpen = true, onModelChange }: PublicViewportProps) {
  const config = useConfiguratorStore((s) => s.config);
  const environment = useConfiguratorStore((s) => s.environment);
  const unit = useConfiguratorStore((s) => s.unit);
  const cameraPreset = useConfiguratorStore((s) => s.cameraPreset);
  const showDimensions = useConfiguratorStore((s) => s.showDimensions);
  const applyPreset = useConfiguratorStore((s) => s.applyPreset);
  const triggerCameraPreset = useConfiguratorStore((s) => s.triggerCameraPreset);
  const toggleDimensions = useConfiguratorStore((s) => s.toggleDimensions);

  const { t, getPresetCopy } = useTranslation();

  const currentIdx = Math.max(
    0,
    FURNITURE_PRESETS.findIndex((p) => p.id === config.presetId)
  );
  const presetMeta = FURNITURE_PRESETS[currentIdx];
  const localizedPreset = presetMeta
    ? getPresetCopy(presetMeta.id, presetMeta.name, presetMeta.subtitle)
    : { name: config.projectName, subtitle: '' };

  const categoryLabels: Record<Exclude<PresetCategoryFilter, 'All'>, string> = {
    Reception: t.presetsPanel.reception,
    Retail: t.presetsPanel.retail,
    Desk: t.presetsPanel.desk,
    Table: t.presetsPanel.table,
  };

  const categoryLabel = presetMeta
    ? categoryLabels[presetMeta.categoryGroup]
    : t.categories[config.category];

  const stepPreset = (delta: number) => {
    const nextIdx =
      (currentIdx + delta + FURNITURE_PRESETS.length) % FURNITURE_PRESETS.length;
    const nextPreset = FURNITURE_PRESETS[nextIdx];
    applyPreset(nextPreset.id);
    onModelChange?.(nextPreset.id);
  };

  const fmt = (cm: number) => formatCmValue(cm, unit);
  const unitLabel = t.units[unit];
  const dims = config.dimensions;

  const views: Array<{
    id: CameraPreset;
    label: string;
    Icon: typeof CubeOrbitIcon;
  }> = [
    { id: 'perspective', label: t.publicView.view3D, Icon: CubeOrbitIcon },
    { id: 'front', label: t.publicView.viewFront, Icon: ElevationFrontIcon },
    { id: 'side', label: t.publicView.viewSide, Icon: ElevationSideIcon },
    ...(environment.enabled
      ? [
          {
            id: 'room-overview' as CameraPreset,
            label: t.publicView.tabs.scene,
            Icon: SpatialRoomIcon,
          },
        ]
      : []),
  ];

  const formattedIndex = String(currentIdx + 1).padStart(2, '0');
  const formattedTotal = String(FURNITURE_PRESETS.length).padStart(2, '0');

  return (
    <div className="relative w-full h-full bg-[var(--bg-workspace)] overflow-hidden">
      {/* 100% Full-Bleed Live 3D Stage */}
      <FurnitureScene />

      {/* Subtle top readability scrim for unboxed editorial title */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-44 z-[5]"
        style={{
          background:
            'linear-gradient(to bottom, var(--stage-scrim-top) 0%, transparent 100%)',
        }}
      />

      {/* Unboxed Editorial Piece Title (Top-Start below floating header) */}
      <div
        className={`pointer-events-none absolute top-[4.75rem] md:top-20 start-4 md:start-7 end-4 z-10 transition-all duration-200 ${
          panelOpen ? 'lg:end-[420px]' : 'lg:end-28'
        }`}
      >
        <div data-tour="stage-title" className="inline-block max-w-full">
        <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.08em] text-[var(--text-secondary)]">
          <span className="font-mono-tabular text-[var(--accent)]">
            {presetMeta?.code ?? formattedIndex}
          </span>
          <span aria-hidden="true" className="w-5 h-px bg-[var(--border-strong)]" />
          <span>{categoryLabel}</span>
          {environment.enabled && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[160px] sm:max-w-none text-[var(--text-primary)]">
                {t.environmentPanel.presetNames[environment.presetId] ??
                  environment.presetId}
              </span>
            </>
          )}
        </div>

        <h1 className="mt-1 font-luxury text-[1.75rem] sm:text-[2.15rem] md:text-[2.5rem] font-medium leading-[1.06] tracking-[-0.01em] text-[var(--text-primary)] [text-wrap:balance] truncate max-w-xl">
          {localizedPreset.name}
        </h1>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-tabular dir-ltr text-[var(--text-primary)]/90">
            {fmt(dims.width)} × {fmt(dims.height)} × {fmt(dims.depth)} {unitLabel}
          </span>
          {localizedPreset.subtitle && (
            <span className="hidden md:inline text-[var(--text-secondary)] truncate max-w-md">
              · {localizedPreset.subtitle}
            </span>
          )}
        </div>
        </div>
      </div>

      {/* Floating Bottom Gallery Controls (Stepper + Camera Bar) */}
      <div
        data-tour="camera-bar"
        className={`pointer-events-none absolute bottom-[4.75rem] lg:bottom-6 start-3 end-3 lg:start-7 z-10 flex flex-wrap items-center justify-center lg:justify-between gap-2.5 transition-all duration-200 ${
          panelOpen ? 'lg:end-[404px]' : 'lg:end-28'
        }`}
      >
        {/* Collection Prev / Next Stepper */}
        <div className="pointer-events-auto inline-flex items-center gap-1 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-full p-1 shadow-xl">
          <button
            type="button"
            onClick={() => stepPreset(-1)}
            aria-label={t.publicView.prevModel}
            title={t.publicView.prevModel}
            className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
          >
            <StepChevronIcon direction="prev" className="w-4 h-4" />
          </button>
          <span className="px-2 text-[11px] font-mono-tabular dir-ltr text-[var(--text-primary)] select-none">
            {formattedIndex}
            <span className="text-[var(--text-secondary)]"> / {formattedTotal}</span>
          </span>
          <button
            type="button"
            onClick={() => stepPreset(1)}
            aria-label={t.publicView.nextModel}
            title={t.publicView.nextModel}
            className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
          >
            <StepChevronIcon direction="next" className="w-4 h-4" />
          </button>
        </div>

        {/* Sleek Camera Angle & Ruler Capsule */}
        <div className="pointer-events-auto inline-flex items-center gap-0.5 bg-[var(--bg-glass-strong)] backdrop-blur-xl border border-[var(--border-glass)] rounded-full p-1 shadow-xl max-w-full overflow-x-auto no-scrollbar">
          {views.map(({ id, label, Icon }) => {
            const active = cameraPreset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => triggerCameraPreset(id)}
                title={label}
                className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] font-medium'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}

          <span className="h-4 w-px bg-[var(--border-glass)] mx-1 shrink-0" />

          <button
            type="button"
            onClick={toggleDimensions}
            aria-pressed={showDimensions}
            title={t.publicView.showRuler}
            className={`inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
              showDimensions
                ? 'bg-[var(--bg-active)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            <CaliperIcon className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t.publicView.showRuler}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerCameraPreset(environment.enabled ? 'room-overview' : 'perspective')
            }
            title={t.publicView.resetView}
            aria-label={t.publicView.resetView}
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-full transition-colors shrink-0"
          >
            <ResetOrbitIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Subtle Orbit Tip (Wide Desktop Only) */}
        <span className="hidden 2xl:inline text-[11px] text-[var(--text-secondary)] select-none bg-[var(--bg-glass)] backdrop-blur-sm px-3 py-1.5 rounded-full border border-[var(--border-glass)]">
          {t.publicView.orbitHint}
        </span>
      </div>
    </div>
  );
}
