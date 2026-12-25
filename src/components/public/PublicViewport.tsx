import { RotateCcw, Ruler } from 'lucide-react';
import { FurnitureScene } from '@/src/components/three/FurnitureScene';
import { FURNITURE_PRESETS } from '@/src/data/presets';
import { useTranslation } from '@/src/i18n/useTranslation';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { CameraPreset } from '@/src/types/configurator';
import { PresetCategoryFilter } from '@/src/types/furniture';

export function PublicViewport() {
  const config = useConfiguratorStore((s) => s.config);
  const environment = useConfiguratorStore((s) => s.environment);
  const unit = useConfiguratorStore((s) => s.unit);
  const cameraPreset = useConfiguratorStore((s) => s.cameraPreset);
  const showDimensions = useConfiguratorStore((s) => s.showDimensions);
  const triggerCameraPreset = useConfiguratorStore((s) => s.triggerCameraPreset);
  const toggleDimensions = useConfiguratorStore((s) => s.toggleDimensions);

  const { t, getPresetCopy } = useTranslation();

  const presetMeta = FURNITURE_PRESETS.find((p) => p.id === config.presetId);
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

  const fmt = (cm: number) => formatCmValue(cm, unit);
  const unitLabel = t.units[unit];
  const dims = config.dimensions;

  const views: Array<{ id: CameraPreset; label: string }> = [
    { id: 'perspective', label: t.publicView.view3D },
    { id: 'front', label: t.publicView.viewFront },
    { id: 'side', label: t.publicView.viewSide },
    ...(environment.enabled
      ? [{ id: 'room-overview' as CameraPreset, label: t.publicView.tabs.scene }]
      : []),
  ];

  return (
    <div className="relative w-full h-full bg-[var(--bg-workspace)] overflow-hidden">
      <FurnitureScene />

      {/* Minimal Top-Start Model Info Overlay (Unboxed Typography) */}
      <div className="pointer-events-none absolute top-4 start-4 end-4 md:end-auto z-10">
        <div className="inline-block bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--border-default)] rounded-md px-3.5 py-2 shadow-sm max-w-full">
          <h1 className="font-display text-sm md:text-base font-semibold text-[var(--text-primary)] leading-tight truncate">
            {localizedPreset.name}
          </h1>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[var(--text-secondary)]">
            <span>{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular dir-ltr text-[var(--text-primary)]">
              {fmt(dims.width)} × {fmt(dims.height)} × {fmt(dims.depth)} {unitLabel}
            </span>
            {environment.enabled && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[150px] sm:max-w-none text-[var(--accent)]">
                  {t.environmentPanel.presetNames[environment.presetId] ??
                    environment.presetId}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Subtle Bottom-Center Quick Camera Bar */}
      <div className="pointer-events-none absolute bottom-3 md:bottom-5 inset-x-0 z-10 flex flex-col items-center gap-1.5 px-3">
        <p className="hidden md:block text-[11px] text-[var(--text-secondary)] bg-[var(--bg-overlay)]/80 backdrop-blur-xs px-2.5 py-0.5 rounded-sm">
          {t.publicView.orbitHint}
        </p>
        <div className="pointer-events-auto flex items-center gap-1 bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--border-default)] rounded-md p-1 shadow-lg max-w-full overflow-x-auto no-scrollbar">
          {views.map((view) => {
            const active = cameraPreset === view.id;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => triggerCameraPreset(view.id)}
                className={`px-3 py-1.5 text-xs rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] font-medium'
                }`}
              >
                {view.label}
              </button>
            );
          })}

          <span className="h-4 w-px bg-[var(--border-default)] mx-0.5 shrink-0" />

          <button
            type="button"
            onClick={toggleDimensions}
            aria-pressed={showDimensions}
            title={t.publicView.showRuler}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              showDimensions
                ? 'bg-[var(--bg-active)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.publicView.showRuler}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerCameraPreset(environment.enabled ? 'room-overview' : 'perspective')
            }
            title={t.publicView.resetView}
            aria-label={t.publicView.resetView}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-sm transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
