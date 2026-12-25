import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { resolveStructureStyle } from '@/src/lib/geometry/polygonGenerator';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

function ToggleRow({
  label,
  hint,
  checked,
  onToggle,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-0.5">
      <div className="min-w-0">
        <span className="block text-xs font-medium text-[var(--text-primary)] truncate">
          {label}
        </span>
        <span className="block text-[11px] text-[var(--text-secondary)] truncate">
          {hint}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
        }`}
      >
        <span
          className={`block w-4 h-4 rounded-full bg-[var(--bg-sidebar)] transition-transform ${
            checked ? 'ltr:translate-x-4 rtl:-translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}

export function AccessoriesPanel() {
  const config = useConfiguratorStore((s) => s.config);
  const accessories = config.accessories;
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const structureStyle = resolveStructureStyle(config);
  const { t } = useTranslation();

  const toggle = (
    key:
      | 'transactionRiser'
      | 'cableGrommet'
      | 'bagShelf'
      | 'storagePedestal'
      | 'displayVitrine'
  ) => {
    updateConfig((draft) => {
      draft.accessories[key] = !draft.accessories[key];
      return draft;
    });
  };

  return (
    <div className="space-y-3">
      {structureStyle === 'counter' && (
        <>
          <ToggleRow
            label={t.accessoriesPanel.transactionRiser}
            hint={t.accessoriesPanel.transactionRiserHint}
            checked={accessories.transactionRiser}
            onToggle={() => toggle('transactionRiser')}
          />

          {accessories.transactionRiser && (
            <div className="ps-2 border-s border-[var(--border-default)]">
              <Slider
                label={t.accessoriesPanel.riserElevation}
                value={accessories.riserHeightCm}
                min={8}
                max={22}
                step={1}
                unit={t.units.cm}
                onChange={(v) =>
                  updateConfig((draft) => {
                    draft.accessories.riserHeightCm = v;
                    return draft;
                  })
                }
              />
            </div>
          )}

          <ToggleRow
            label={t.accessoriesPanel.bagShelf}
            hint={t.accessoriesPanel.bagShelfHint}
            checked={accessories.bagShelf}
            onToggle={() => toggle('bagShelf')}
          />

          <ToggleRow
            label={t.accessoriesPanel.displayVitrine}
            hint={t.accessoriesPanel.displayVitrineHint}
            checked={Boolean(accessories.displayVitrine)}
            onToggle={() => toggle('displayVitrine')}
          />
        </>
      )}

      {structureStyle !== 'table-pedestal' && (
        <ToggleRow
          label={t.accessoriesPanel.storagePedestal}
          hint={t.accessoriesPanel.storagePedestalHint}
          checked={accessories.storagePedestal}
          onToggle={() => toggle('storagePedestal')}
        />
      )}

      <ToggleRow
        label={t.accessoriesPanel.cableGrommet}
        hint={t.accessoriesPanel.cableGrommetHint}
        checked={accessories.cableGrommet}
        onToggle={() => toggle('cableGrommet')}
      />
    </div>
  );
}
