import {
  Box,
  Compass,
  Expand,
  Focus,
  Grid3x3,
  Layers,
  RotateCcw,
  Ruler,
  SunMedium,
} from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { CameraPreset } from '@/src/types/configurator';

export function Toolbar() {
  const cameraPreset = useConfiguratorStore((s) => s.cameraPreset);
  const projectionMode = useConfiguratorStore((s) => s.projectionMode);
  const showGrid = useConfiguratorStore((s) => s.showGrid);
  const showDimensions = useConfiguratorStore((s) => s.showDimensions);
  const studioTheme = useConfiguratorStore((s) => s.studioTheme);
  const explodedView = useConfiguratorStore((s) => s.explodedView);
  const cameraFramingMode = useConfiguratorStore((s) => s.cameraFramingMode);
  const envEnabled = useConfiguratorStore((s) => s.environment.enabled);

  const triggerCameraPreset = useConfiguratorStore((s) => s.triggerCameraPreset);
  const setProjectionMode = useConfiguratorStore((s) => s.setProjectionMode);
  const toggleGrid = useConfiguratorStore((s) => s.toggleGrid);
  const toggleDimensions = useConfiguratorStore((s) => s.toggleDimensions);
  const toggleStudioTheme = useConfiguratorStore((s) => s.toggleStudioTheme);
  const setExplodedView = useConfiguratorStore((s) => s.setExplodedView);
  const fitEntireScene = useConfiguratorStore((s) => s.fitEntireScene);
  const focusFurnitureOnly = useConfiguratorStore((s) => s.focusFurnitureOnly);

  const { t } = useTranslation();

  const CAMERA_VIEWS: Array<{ id: CameraPreset; label: string }> = [
    { id: 'perspective', label: t.toolbar.perspective3D },
    { id: 'front', label: t.toolbar.front },
    { id: 'side', label: t.toolbar.side },
    { id: 'top', label: t.toolbar.top },
    ...(envEnabled
      ? [{ id: 'room-overview' as CameraPreset, label: t.environmentPanel.camRoomOverview }]
      : []),
  ];

  return (
    <div className="pointer-events-auto max-w-full overflow-x-auto no-scrollbar flex items-center gap-1 md:gap-1.5 bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--border-default)] rounded-lg md:rounded-md px-1.5 md:px-2 py-1 md:py-1.5 shadow-lg">
      {/* Camera View Presets */}
      <div className="flex items-center gap-0.5 pe-1 md:pe-1.5 border-e border-[var(--border-default)] shrink-0">
        {CAMERA_VIEWS.map((view) => {
          const active = cameraPreset === view.id;
          return (
            <button
              key={view.id}
              type="button"
              onClick={() => triggerCameraPreset(view.id)}
              title={view.label}
              className={`px-2 md:px-2.5 py-1.5 md:py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              {view.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => triggerCameraPreset(envEnabled ? 'room-overview' : 'perspective')}
          title={t.toolbar.resetCamera}
          aria-label={t.toolbar.resetCamera}
          className="p-2 md:p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-sm transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Fit Scene / Furniture Only Framing Toggle */}
      <button
        type="button"
        onClick={() =>
          cameraFramingMode === 'scene' ? focusFurnitureOnly() : fitEntireScene()
        }
        title={t.toolbar.toggleFraming}
        aria-label={t.toolbar.toggleFraming}
        className={`inline-flex items-center gap-1.5 p-2 md:px-2.5 md:py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
          cameraFramingMode === 'scene'
            ? 'bg-[var(--bg-active)] text-[var(--accent)] border border-[var(--accent-border)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        {cameraFramingMode === 'scene' ? (
          <Expand className="w-3.5 h-3.5" />
        ) : (
          <Focus className="w-3.5 h-3.5" />
        )}
        <span className="hidden lg:inline">
          {cameraFramingMode === 'scene'
            ? envEnabled
              ? t.environmentPanel.showEntireRoom
              : t.toolbar.fitScene
            : t.toolbar.furnitureView}
        </span>
      </button>

      {/* Dimensions Toggle */}
      <button
        type="button"
        onClick={toggleDimensions}
        title={t.toolbar.toggleDims}
        aria-label={t.toolbar.toggleDims}
        className={`inline-flex items-center gap-1.5 p-2 md:px-2.5 md:py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
          showDimensions
            ? 'bg-[var(--bg-active)] text-[var(--accent)] border border-[var(--accent-border)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        <Ruler className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">{t.toolbar.dims}</span>
      </button>

      {/* Projection Toggle (Perspective / Orthographic) */}
      <button
        type="button"
        onClick={() =>
          setProjectionMode(
            projectionMode === 'perspective' ? 'orthographic' : 'perspective'
          )
        }
        title={t.toolbar.toggleProjection}
        aria-label={t.toolbar.toggleProjection}
        className={`hidden sm:inline-flex items-center gap-1.5 p-2 md:px-2.5 md:py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
          projectionMode === 'orthographic'
            ? 'bg-[var(--bg-active)] text-[var(--accent)] border border-[var(--accent-border)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        {projectionMode === 'perspective' ? (
          <Compass className="w-3.5 h-3.5" />
        ) : (
          <Box className="w-3.5 h-3.5" />
        )}
        <span className="hidden md:inline">
          {projectionMode === 'perspective' ? t.toolbar.persp : t.toolbar.ortho}
        </span>
      </button>

      {/* Grid Toggle */}
      <button
        type="button"
        onClick={toggleGrid}
        title={t.toolbar.toggleGrid}
        aria-label={t.toolbar.toggleGrid}
        className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
          showGrid
            ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-strong)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        <Grid3x3 className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">{t.toolbar.grid}</span>
      </button>

      {/* Studio Lighting Theme Toggle */}
      <button
        type="button"
        onClick={toggleStudioTheme}
        title={t.toolbar.toggleTheme}
        aria-label={t.toolbar.toggleTheme}
        className={`hidden sm:inline-flex items-center gap-1.5 p-2 md:px-2.5 md:py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
          studioTheme === 'warm-showroom'
            ? 'bg-[var(--bg-active)] text-[var(--accent)] border border-[var(--accent-border)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        <SunMedium className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">
          {studioTheme === 'dark-gallery' ? t.toolbar.gallery : t.toolbar.showroom}
        </span>
      </button>

      {/* Exploded Assembly Toggle */}
      <button
        type="button"
        onClick={() => setExplodedView(explodedView > 0.1 ? 0 : 1)}
        title={t.toolbar.toggleExplode}
        aria-label={t.toolbar.toggleExplode}
        className={`inline-flex items-center gap-1.5 p-2 md:px-2.5 md:py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
          explodedView > 0.1
            ? 'bg-[var(--bg-active)] text-[var(--accent)] border border-[var(--accent-border)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        <Layers className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">{t.toolbar.explode}</span>
      </button>
    </div>
  );
}
