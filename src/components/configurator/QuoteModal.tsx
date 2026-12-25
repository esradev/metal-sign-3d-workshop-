import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Send, X } from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { getStyleIsManufacturingReady } from '@/src/lib/branding/brandingMaterials';
import { submitQuoteRequest } from '@/src/lib/export/quoteService';
import { calculateFurnitureMetrics } from '@/src/lib/geometry/polygonGenerator';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { BrandingSurfaceId } from '@/src/types/branding';

export function QuoteModal() {
  const open = useConfiguratorStore((s) => s.quoteModalOpen);
  const setOpen = useConfiguratorStore((s) => s.setQuoteModalOpen);
  const config = useConfiguratorStore((s) => s.config);
  const captureScreenshot = useConfiguratorStore((s) => s.captureScreenshot);
  const { t, format, getMaterialName } = useTranslation();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    submittedAt: string;
  } | null>(null);

  const metrics = useMemo(() => calculateFurnitureMetrics(config), [config]);

  useEffect(() => {
    if (open) {
      setPreviewUrl(captureScreenshot());
      setConfirmation(null);
      setErrorMsg(null);
    }
  }, [open, captureScreenshot]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg(t.quoteModal.validationError);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    const refCode = `MS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const result = await submitQuoteRequest({
      submittedAt: new Date().toISOString(),
      referenceCode: refCode,
      customer: {
        fullName: fullName.trim(),
        company: company.trim(),
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
      },
      config,
      previewDataUrl: previewUrl,
    });

    setSubmitting(false);
    if (result.success) {
      setConfirmation({
        referenceCode: result.referenceCode,
        submittedAt: result.submittedAt,
      });
    }
  };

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

  const activeAccessories = [
    config.accessories.transactionRiser &&
      format(t.quoteModal.riserItem, { h: config.accessories.riserHeightCm }),
    config.accessories.cableGrommet && t.quoteModal.grommetItem,
    config.accessories.bagShelf && t.quoteModal.bagShelfItem,
    config.accessories.storagePedestal && t.quoteModal.pedestalItem,
    config.accessories.displayVitrine && t.accessoriesPanel.displayVitrine,
  ].filter(Boolean) as string[];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-modal-backdrop)] backdrop-blur-xs p-2.5 sm:p-4">
      <div className="w-full max-w-4xl bg-[var(--bg-sidebar)] border border-[var(--border-default)] rounded-md shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border-default)]">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              {t.quoteModal.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.quoteModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t.quoteModal.close}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmation ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[var(--bg-active)] border border-[var(--accent-border)] flex items-center justify-center mx-auto text-[var(--accent)]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                {t.quoteModal.preparedTitle}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                {t.quoteModal.preparedTextA}{' '}
                <strong className="text-[var(--text-primary)]">
                  {config.projectName}
                </strong>{' '}
                {t.quoteModal.preparedTextB}{' '}
                <span className="font-mono-tabular dir-ltr text-[var(--accent)]">
                  {confirmation.referenceCode}
                </span>
                . {t.quoteModal.preparedTextC}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-5 py-2 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] rounded hover:bg-[var(--accent-hover)] transition-colors"
            >
              {t.quoteModal.returnBtn}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[var(--border-default)]"
          >
            {/* Start Column: Specification Summary */}
            <div className="p-4 sm:p-5 space-y-4 bg-[var(--bg-secondary)]">
              <div className="rounded border border-[var(--border-default)] bg-[#14171A] overflow-hidden">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`${config.projectName} 3D Preview`}
                    className="w-full h-44 object-contain"
                  />
                ) : (
                  <div className="h-36 flex items-center justify-center text-xs text-[#A1A1AA]">
                    {t.quoteModal.previewCaptured}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-2">
                  <span className="font-display font-semibold text-[var(--text-primary)]">
                    {config.projectName}
                  </span>
                  <span className="text-[var(--accent)]">
                    {t.categories[config.category]}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.dimensionsLabel}
                  </span>
                  <span className="font-mono-tabular dir-ltr text-[var(--text-primary)]">
                    {metrics.widthCm} × {metrics.heightCm} × {metrics.depthCm}{' '}
                    {t.units.cm}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.panelConfigLabel}
                  </span>
                  <span className="font-mono-tabular text-[var(--text-primary)]">
                    {metrics.frontPanelCount} {t.sidebar.facetsUnit} ·{' '}
                    {config.geometry.panelAngleDeg}° {t.quoteModal.foldWord} ·{' '}
                    {t.sidePanelsPanel.shapes[config.geometry.sidePanelShape]}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.primaryMaterial}
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {getMaterialName(config.materials.primaryFacade)}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.accentMaterial}
                  </span>
                  <span className="text-[var(--accent)]">
                    {getMaterialName(config.materials.accentFacade)}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.countertop}
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {getMaterialName(config.materials.countertop)} (
                    {t.countertopPanel.profiles[config.geometry.countertopProfile]})
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.ledLighting}
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {config.led.enabled
                      ? `${t.lightingPanel.positions[config.led.position]} · ${config.led.color}`
                      : t.quoteModal.disabled}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">
                    {t.quoteModal.accessoriesTrim}
                  </span>
                  <span className="text-end text-[var(--text-primary)] max-w-[200px]">
                    {activeAccessories.length > 0
                      ? activeAccessories.join(' · ')
                      : t.quoteModal.standardShell}
                  </span>
                </div>

                <div className="pt-2 border-t border-[var(--border-default)] space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {t.quoteModal.brandingSummary}
                    </span>
                    <span className="text-end text-[var(--text-primary)]">
                      {brandingList.length > 0
                        ? `${brandingList.length}`
                        : t.quoteModal.noBranding}
                    </span>
                  </div>
                  {brandingList.map((b) => {
                    const mfg = getStyleIsManufacturingReady(b.style, b.type);
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between gap-2 text-[11px] px-2 py-1 rounded bg-[var(--bg-card)] border border-[var(--border-default)]"
                      >
                        <span className="truncate text-[var(--text-primary)]">
                          {b.type === 'text' ? `"${b.text.replace(/\s+/g, ' ')}"` : b.name} ·{' '}
                          {formatSurfaceName(b.surfaceId)}
                        </span>
                        <span className="shrink-0 text-[var(--text-secondary)]">
                          {t.brandingPanel.styles[b.style]} (
                          {mfg.ready
                            ? t.brandingPanel.fabricationReadyBadge
                            : t.brandingPanel.visualPreviewBadge}
                          )
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* End Column: Customer Inquiry Form */}
            <div className="p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    {t.quoteModal.customerName}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.quoteModal.customerPlaceholder}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    {t.quoteModal.company}
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={t.quoteModal.companyPlaceholder}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1">
                      {t.quoteModal.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.quoteModal.phonePlaceholder}
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1">
                      {t.quoteModal.email}
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.quoteModal.emailPlaceholder}
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    {t.quoteModal.notes}
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.quoteModal.notesPlaceholder}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none resize-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-[var(--danger)]">{errorMsg}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)]"
                >
                  {t.quoteModal.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50 rounded transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {submitting ? t.quoteModal.submitting : t.quoteModal.submit}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
