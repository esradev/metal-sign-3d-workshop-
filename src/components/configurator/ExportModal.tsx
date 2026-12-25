import { useEffect, useMemo, useState } from 'react';
import { Camera, FileCode2, Printer, Ruler, X } from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { getStyleIsManufacturingReady } from '@/src/lib/branding/brandingMaterials';
import { BRANDING_FONTS } from '@/src/lib/branding/fontRegistry';
import {
  downloadDataUrlPNG,
  triggerPrintableSpecSheet,
} from '@/src/lib/export/exportImage';
import { exportConfigurationJSON } from '@/src/lib/export/exportJSON';
import { calculateFurnitureMetrics } from '@/src/lib/geometry/polygonGenerator';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { BrandingSurfaceId } from '@/src/types/branding';

export function ExportModal() {
  const open = useConfiguratorStore((s) => s.exportModalOpen);
  const setOpen = useConfiguratorStore((s) => s.setExportModalOpen);
  const config = useConfiguratorStore((s) => s.config);
  const captureScreenshot = useConfiguratorStore((s) => s.captureScreenshot);
  const setWorkspaceMode = useConfiguratorStore((s) => s.setWorkspaceMode);
  const { t, getMaterialName } = useTranslation();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const metrics = useMemo(() => calculateFurnitureMetrics(config), [config]);
  const brandingList = config.branding ?? [];

  const formatSurfaceName = (surfaceId: BrandingSurfaceId): string => {
    if (surfaceId.startsWith('front-panel-')) {
      const idx = Number(surfaceId.replace('front-panel-', '')) + 1;
      return `${t.brandingPanel.surfaceFrontPanel} ${String(idx).padStart(2, '0')}`;
    }
    if (surfaceId === 'side-left') return t.brandingPanel.surfaceSideLeft;
    if (surfaceId === 'side-right') return t.brandingPanel.surfaceSideRight;
    if (surfaceId === 'countertop') return t.brandingPanel.surfaceCountertop;
    return t.brandingPanel.surfaceCore;
  };

  useEffect(() => {
    if (open) {
      setPreviewUrl(captureScreenshot());
    }
  }, [open, captureScreenshot]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-modal-backdrop)] backdrop-blur-xs p-2.5 sm:p-4 print:static print:bg-white print:p-0">
      <div className="w-full max-w-2xl bg-[var(--bg-sidebar)] border border-[var(--border-default)] rounded-md shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] print:border-0 print:shadow-none print:bg-white print:text-black">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border-default)] print:hidden">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              {t.exportModal.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.exportModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t.exportModal.close}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 sm:space-y-5">
          {/* High-Res Preview Frame */}
          <div className="rounded border border-[var(--border-default)] bg-[#14171A] overflow-hidden">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`${config.projectName} 3D Render`}
                className="w-full h-56 object-contain bg-[#14171A]"
              />
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-[#A1A1AA]">
                {t.exportModal.previewUnavailable}
              </div>
            )}
          </div>

          {/* Printable Specification Summary */}
          <div className="border border-[var(--border-default)] rounded p-4 bg-[var(--bg-secondary)] space-y-3 print:border-gray-300 print:bg-white">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-2 print:border-gray-300">
              <div>
                <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] print:text-black">
                  {config.projectName}
                </h3>
                <span className="text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.brandName} · {t.categories[config.category]} ·{' '}
                  {t.exportModal.specSubtitle}
                </span>
              </div>
              <span className="font-mono-tabular dir-ltr text-xs text-[var(--accent)] print:text-black">
                {metrics.widthCm} × {metrics.heightCm} × {metrics.depthCm} {t.units.cm}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="block text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.exportModal.frontFacets}
                </span>
                <span className="font-mono-tabular font-medium text-[var(--text-primary)] print:text-black">
                  {metrics.frontPanelCount} {t.exportModal.panelsWord} ({metrics.totalFacadeAreaM2}{' '}
                  {t.units.m2})
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.exportModal.primaryFinish}
                </span>
                <span className="font-medium text-[var(--text-primary)] print:text-black">
                  {getMaterialName(config.materials.primaryFacade)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.exportModal.accentFinish}
                </span>
                <span className="font-medium text-[var(--text-primary)] print:text-black">
                  {getMaterialName(config.materials.accentFacade)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.exportModal.countertop}
                </span>
                <span className="font-medium text-[var(--text-primary)] print:text-black">
                  {getMaterialName(config.materials.countertop)} ({metrics.countertopThicknessCm}{' '}
                  {t.units.cm})
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.exportModal.ledIllumination}
                </span>
                <span className="font-medium text-[var(--text-primary)] print:text-black">
                  {config.led.enabled
                    ? `${t.lightingPanel.positions[config.led.position]} (${config.led.color})`
                    : t.exportModal.none}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-secondary)] print:text-gray-600">
                  {t.exportModal.estWeight}
                </span>
                <span className="font-mono-tabular font-medium text-[var(--text-primary)] print:text-black">
                  {metrics.estimatedWeightKg} {t.units.kg}
                </span>
              </div>
            </div>

            {brandingList.length > 0 && (
              <div className="pt-3 border-t border-[var(--border-default)] print:border-gray-300 space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] print:text-gray-700">
                  {t.exportModal.brandingSchedule} ({brandingList.length})
                </h4>
                <div className="space-y-1.5">
                  {brandingList.map((b) => {
                    const mfg = getStyleIsManufacturingReady(b.style, b.type);
                    const fontDef = BRANDING_FONTS.find((f) => f.id === b.fontId);
                    const customFont = (config.customFonts ?? []).find((f) => f.id === b.fontId);
                    const fontLabel =
                      b.type === 'text'
                        ? customFont?.name ?? fontDef?.label ?? b.fontId
                        : b.imageFilename || b.name;
                    return (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-[11px] p-2 rounded border border-[var(--border-default)] bg-[var(--bg-card)] print:border-gray-300 print:bg-gray-50"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[var(--text-primary)] print:text-black">
                            {b.type === 'text' ? `"${b.text.replace(/\s+/g, ' ')}"` : b.name}
                          </span>{' '}
                          <span className="text-[var(--text-secondary)] print:text-gray-600">
                            · {fontLabel} · {formatSurfaceName(b.surfaceId)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono-tabular">
                          <span className="text-[var(--text-primary)] print:text-black">
                            {t.brandingPanel.styles[b.style]}
                            {(b.style === 'raised-3d' ||
                              b.style === 'metallic-3d' ||
                              b.style === 'backlit') &&
                              ` (${b.extrusionDepthMm}${t.units.mm})`}
                            {b.style === 'backlit' && ` · LED ${b.backlit.color}`}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9.5px] ${
                              mfg.ready
                                ? 'bg-emerald-500/15 text-emerald-400 print:text-emerald-700'
                                : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] print:text-gray-600'
                            }`}
                          >
                            {mfg.ready
                              ? t.brandingPanel.fabricationReadyBadge
                              : t.brandingPanel.visualPreviewBadge}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Export Actions */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-t border-[var(--border-default)] bg-[var(--bg-secondary)] grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-end gap-2 sm:gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setWorkspaceMode('technical-drawings');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--accent-border)] rounded transition-colors"
          >
            <Ruler className="w-3.5 h-3.5 text-[var(--accent)]" />
            {t.exportModal.openTechDrawings}
          </button>

          <button
            type="button"
            onClick={() => triggerPrintableSpecSheet()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--border-strong)] rounded transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.exportModal.printSpec}
          </button>

          <button
            type="button"
            onClick={() => exportConfigurationJSON(config)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--accent-border)] rounded transition-colors"
          >
            <FileCode2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            {t.exportModal.exportJson}
          </button>

          <button
            type="button"
            disabled={!previewUrl}
            onClick={() => {
              if (previewUrl) {
                downloadDataUrlPNG(previewUrl, config.projectName);
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-40 rounded transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            {t.exportModal.downloadPng}
          </button>
        </div>
      </div>
    </div>
  );
}
