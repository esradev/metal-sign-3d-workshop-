import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 cursor-pointer py-0.5">
      <span className="text-xs text-[var(--text-secondary)]">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 accent-[var(--accent)] rounded cursor-pointer"
      />
    </label>
  );
}

export function FinishingPanel() {
  const finishing = useConfiguratorStore((s) => s.config.finishing);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <Slider
        label={t.finishingPanel.seamGap}
        value={finishing.panelGapMm}
        min={1}
        max={12}
        step={1}
        unit={t.units.mm}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.finishing.panelGapMm = v;
            return draft;
          })
        }
      />

      <CheckRow
        label={t.finishingPanel.shadowTrim}
        checked={finishing.seamShadowTrim}
        onChange={() =>
          updateConfig((draft) => {
            draft.finishing.seamShadowTrim = !draft.finishing.seamShadowTrim;
            return draft;
          })
        }
      />

      <CheckRow
        label={t.finishingPanel.levelingFeet}
        checked={finishing.levelingFeetVisible}
        onChange={() =>
          updateConfig((draft) => {
            draft.finishing.levelingFeetVisible = !draft.finishing.levelingFeetVisible;
            return draft;
          })
        }
      />

      <CheckRow
        label={t.finishingPanel.chamferPolish}
        checked={finishing.edgeChamferPolish}
        onChange={() =>
          updateConfig((draft) => {
            draft.finishing.edgeChamferPolish = !draft.finishing.edgeChamferPolish;
            return draft;
          })
        }
      />
    </div>
  );
}
