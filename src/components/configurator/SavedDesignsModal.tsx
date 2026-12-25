import { ChangeEvent, useState } from 'react';
import { Copy, FolderOpen, Plus, Trash2, Upload, X } from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import { parseImportedJSON } from '@/src/lib/export/exportJSON';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

export function SavedDesignsModal() {
  const open = useConfiguratorStore((s) => s.savedModalOpen);
  const setOpen = useConfiguratorStore((s) => s.setSavedModalOpen);
  const projectName = useConfiguratorStore((s) => s.config.projectName);
  const savedDesigns = useConfiguratorStore((s) => s.savedDesigns);

  const saveCurrentDesign = useConfiguratorStore((s) => s.saveCurrentDesign);
  const loadSavedDesign = useConfiguratorStore((s) => s.loadSavedDesign);
  const duplicateDesign = useConfiguratorStore((s) => s.duplicateDesign);
  const deleteSavedDesign = useConfiguratorStore((s) => s.deleteSavedDesign);
  const loadConfig = useConfiguratorStore((s) => s.loadConfig);

  const { language, t, format } = useTranslation();

  const [nameInput, setNameInput] = useState(projectName);
  const [importError, setImportError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleSave = () => {
    const entry = saveCurrentDesign(nameInput || projectName);
    setSavedNotice(format(t.savedModal.savedToast, { name: entry.name }));
    setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const text = await file.text();
    const parsed = parseImportedJSON(text);
    if (!parsed) {
      setImportError(t.savedModal.invalidJson);
      return;
    }
    loadConfig(parsed);
    setOpen(false);
  };

  const dateLocale =
    language === 'fa' ? 'fa-IR' : language === 'ar' ? 'ar-AE' : 'en-US';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-modal-backdrop)] backdrop-blur-xs p-2.5 sm:p-4">
      <div className="w-full max-w-xl bg-[var(--bg-sidebar)] border border-[var(--border-default)] rounded-md shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border-default)]">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              {t.savedModal.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.savedModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t.savedModal.close}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Save Current Configuration */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            {t.savedModal.saveAs}
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t.savedModal.projectNamePlaceholder}
              className="flex-1 min-w-0 bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] rounded hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.savedModal.saveBtn}
            </button>
          </div>
          {savedNotice && <p className="text-xs text-[var(--accent)]">{savedNotice}</p>}
        </div>

        {/* Saved Designs List */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-2">
          {savedDesigns.length === 0 ? (
            <div className="text-center py-8 text-xs text-[var(--text-secondary)] border border-dashed border-[var(--border-default)] rounded">
              {t.savedModal.emptyState}
            </div>
          ) : (
            savedDesigns.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 p-3 rounded border border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] transition-colors"
              >
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {item.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--text-secondary)] mt-0.5 font-mono-tabular">
                    <span className="dir-ltr">
                      {item.config.dimensions.width}×{item.config.dimensions.height}×
                      {item.config.dimensions.depth} {t.units.cm}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.config.geometry.frontPanelCount} {t.savedModal.facetsLabel}
                    </span>
                    {item.environment?.enabled && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[var(--accent)] font-sans">
                          {t.environmentPanel.presetNames[item.environment.presetId] ??
                            item.environment.presetId}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{new Date(item.updatedAt).toLocaleDateString(dateLocale)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => loadSavedDesign(item.id)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 text-[11px] font-medium bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--accent-border)] rounded transition-colors"
                  >
                    <FolderOpen className="w-3 h-3 text-[var(--accent)]" />
                    {t.savedModal.load}
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateDesign(item.id)}
                    title={t.savedModal.duplicate}
                    aria-label={t.savedModal.duplicate}
                    className="p-2 sm:p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] rounded hover:bg-[var(--bg-card-hover)]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedDesign(item.id)}
                    title={t.savedModal.delete}
                    aria-label={t.savedModal.delete}
                    className="p-2 sm:p-1.5 text-[var(--text-secondary)] hover:text-[var(--danger)] border border-[var(--border-default)] rounded hover:bg-[var(--bg-card-hover)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer JSON Import */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[var(--border-default)] flex items-center justify-between gap-3 bg-[var(--bg-secondary)]">
          <div>
            {importError && (
              <span className="text-xs text-[var(--danger)]">{importError}</span>
            )}
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--accent-border)] rounded cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{t.savedModal.importJson}</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
