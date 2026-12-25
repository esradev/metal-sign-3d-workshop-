import { AlertTriangle, Crosshair, Hand, Move, X } from 'lucide-react';
import { FurnitureScene } from '@/src/components/three/FurnitureScene';
import { useViewportBreakpoint } from '@/src/hooks/useViewportBreakpoint';
import { useTranslation } from '@/src/i18n/useTranslation';
import { checkFurnitureRoomFit } from '@/src/lib/environment/roomMath';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { Toolbar } from './Toolbar';

export function Viewport() {
  const selectedPart = useConfiguratorStore((s) => s.selectedPart);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const setMobileDrawerTab = useConfiguratorStore((s) => s.setMobileDrawerTab);
  const setMobileNavTab = useConfiguratorStore((s) => s.setMobileNavTab);
  const touchHintDismissed = useConfiguratorStore((s) => s.touchHintDismissed);
  const dismissTouchHint = useConfiguratorStore((s) => s.dismissTouchHint);
  const brandingEditMode = useConfiguratorStore((s) => s.brandingEditMode);
  const brandingSurfacePickMode = useConfiguratorStore((s) => s.brandingSurfacePickMode);
  const setBrandingEditMode = useConfiguratorStore((s) => s.setBrandingEditMode);
  const setBrandingSurfacePickMode = useConfiguratorStore((s) => s.setBrandingSurfacePickMode);
  const config = useConfiguratorStore((s) => s.config);
  const dimensions = config.dimensions;
  const environment = useConfiguratorStore((s) => s.environment);
  const unit = useConfiguratorStore((s) => s.unit);
  const { isMobile, isTouchDevice } = useViewportBreakpoint();
  const { t, getPartLabel } = useTranslation();

  const fmt = (cm: number) => formatCmValue(cm, unit);
  const unitLabel = t.units[unit];
  const roomFit = environment.enabled
    ? checkFurnitureRoomFit(config, environment)
    : null;

  const handleEditSelected = () => {
    if (isMobile) {
      setMobileNavTab('more');
    } else {
      setMobileDrawerTab('specs');
    }
  };

  return (
    <div className="relative w-full h-full min-h-[42dvh] bg-[var(--bg-workspace)] overflow-hidden">
      {/* 3D WebGL Canvas */}
      <FurnitureScene />

      {/* Top-Start Minimal Spec Readout */}
      <div className="pointer-events-none absolute top-2.5 md:top-3 start-2.5 md:start-3 end-2.5 md:end-auto z-10 flex flex-col items-start gap-1.5 md:gap-2">
        <div className="bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--border-default)] rounded px-2.5 md:px-3 py-1 md:py-1.5 text-[11px] font-mono-tabular text-[var(--text-secondary)] flex flex-wrap items-center gap-x-2 shadow-sm max-w-full">
          <span className="text-[var(--text-primary)] font-medium dir-ltr">
            {fmt(dimensions.width)} × {fmt(dimensions.height)} × {fmt(dimensions.depth)}{' '}
            {unitLabel}
          </span>
          {environment.enabled && (
            <>
              <span className="text-[var(--border-strong)]">|</span>
              <span className="text-[var(--accent)] font-sans font-medium truncate max-w-[160px] sm:max-w-none">
                {t.environmentPanel.presetNames[environment.presetId] ??
                  environment.presetId}
              </span>
            </>
          )}
          <span className="hidden lg:inline text-[var(--border-strong)]">|</span>
          <span className="hidden lg:inline">{t.viewport.orbitHint}</span>
        </div>

        {/* Furniture Exceeds Room Warning */}
        {roomFit && !roomFit.fits && (
          <div className="inline-flex items-center gap-1.5 bg-amber-950/90 border border-amber-400/60 text-amber-100 rounded px-2.5 py-1 text-[11px] shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{t.environmentPanel.roomFitWarningTitle}</span>
          </div>
        )}

        {/* Selected Component Pill */}
        {selectedPart && (
          <div className="pointer-events-auto inline-flex items-center gap-2 self-start bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--accent-border)] rounded px-2.5 md:px-3 py-1.5 text-xs shadow-sm">
            <span className="text-[var(--accent)] font-medium truncate max-w-[170px] sm:max-w-none">
              {getPartLabel(selectedPart)}
            </span>
            <button
              type="button"
              onClick={handleEditSelected}
              className="lg:hidden text-[11px] font-semibold underline text-[var(--text-primary)]"
            >
              {t.viewport.edit}
            </button>
            <button
              type="button"
              onClick={() => setSelectedPart(null)}
              aria-label={t.viewport.clearSelection}
              className="p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active 3D Branding Edit / Surface Pick Mode Banner */}
        {(brandingEditMode || brandingSurfacePickMode) && (
          <div className="pointer-events-auto inline-flex items-center gap-2 self-start bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--accent-border)] rounded px-2.5 md:px-3 py-1.5 text-xs shadow-sm">
            {brandingSurfacePickMode ? (
              <Crosshair className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            ) : (
              <Move className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            )}
            <span className="text-[var(--text-primary)] font-medium">
              {brandingSurfacePickMode
                ? t.brandingPanel.pickSurfaceHint
                : t.brandingPanel.dragModeHint}
            </span>
            <button
              type="button"
              onClick={() => {
                setBrandingEditMode(false);
                setBrandingSurfacePickMode(false);
              }}
              className="px-2 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-contrast)] text-[11px] font-semibold"
            >
              {t.brandingPanel.done}
            </button>
          </div>
        )}
      </div>

      {/* Dismissible Mobile / Touch Interaction Hint (positioned clear of model center) */}
      {(isMobile || isTouchDevice) && !touchHintDismissed && (
        <div className="lg:hidden pointer-events-none absolute bottom-[4.75rem] md:bottom-16 inset-x-0 z-10 flex justify-center px-3 pb-safe">
          <div className="pointer-events-auto inline-flex items-center gap-2 bg-[var(--bg-overlay)] backdrop-blur-xs border border-[var(--border-default)] rounded-full ps-3 pe-2 py-1 text-[11px] text-[var(--text-secondary)] shadow-md">
            <Hand className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span>{t.viewport.touchOrbitHint}</span>
            <button
              type="button"
              onClick={dismissTouchHint}
              aria-label={t.viewport.dismissHint}
              className="p-0.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Viewport Camera & Overlay Toolbar */}
      <div className="pointer-events-none absolute bottom-3 md:bottom-4 inset-x-0 z-10 flex justify-center px-2.5 md:px-3">
        <Toolbar />
      </div>
    </div>
  );
}
