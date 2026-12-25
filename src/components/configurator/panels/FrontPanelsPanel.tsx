import { RotateCcw } from 'lucide-react';
import { NumberInput } from '@/src/components/ui/NumberInput';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

export function FrontPanelsPanel() {
  const geometry = useConfiguratorStore((s) => s.config.geometry);
  const overrides = useConfiguratorStore((s) => s.config.materials.panelOverrides);
  const unit = useConfiguratorStore((s) => s.unit);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const selectedPart = useConfiguratorStore((s) => s.selectedPart);
  const { t, format } = useTranslation();

  const overrideCount = Object.keys(overrides).length;

  return (
    <div className="space-y-3.5">
      <NumberInput
        label={t.frontPanelsPanel.facetCount}
        value={geometry.frontPanelCount}
        min={2}
        max={14}
        step={1}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.frontPanelCount = v;
            return draft;
          })
        }
      />

      <Slider
        label={t.frontPanelsPanel.foldAngle}
        value={geometry.panelAngleDeg}
        min={0}
        max={35}
        step={1}
        unit={t.units.deg}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.panelAngleDeg = v;
            return draft;
          })
        }
      />

      <Slider
        label={t.frontPanelsPanel.reliefDepth}
        value={geometry.panelDepthCm}
        min={3}
        max={26}
        step={1}
        displayValue={formatCmValue(geometry.panelDepthCm, unit, t.units)}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.panelDepthCm = v;
            return draft;
          })
        }
      />

      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>{t.frontPanelsPanel.selectIndividual}</span>
          {overrideCount > 0 && (
            <button
              type="button"
              onClick={() =>
                updateConfig((draft) => {
                  draft.materials.panelOverrides = {};
                  return draft;
                })
              }
              className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              {format(t.frontPanelsPanel.clearCustom, { count: overrideCount })}
            </button>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: geometry.frontPanelCount }).map((_, idx) => {
            const id: `front-panel-${number}` = `front-panel-${idx}`;
            const isSel = selectedPart === id;
            const hasOverride = Boolean(overrides[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedPart(isSel ? null : id)}
                className={`py-1.5 text-[11px] font-mono-tabular rounded-sm border transition-colors ${
                  isSel
                    ? 'border-[var(--accent-border)] bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : hasOverride
                    ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
