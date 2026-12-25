import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { resolveStructureStyle } from '@/src/lib/geometry/polygonGenerator';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

export function DimensionsPanel() {
  const config = useConfiguratorStore((s) => s.config);
  const dimensions = config.dimensions;
  const unit = useConfiguratorStore((s) => s.unit);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const { t } = useTranslation();

  const structureStyle = resolveStructureStyle(config);

  const fmt = (cm: number) => formatCmValue(cm, unit, t.units);

  const setDim = (key: keyof typeof dimensions, value: number) => {
    updateConfig((draft) => {
      draft.dimensions[key] = value;
      const minHeight =
        structureStyle === 'table-pedestal'
          ? draft.dimensions.countertopThickness + 16
          : draft.dimensions.baseHeight + draft.dimensions.countertopThickness + 18;
      if (draft.dimensions.height < minHeight) {
        draft.dimensions.height = minHeight;
      }
      return draft;
    });
  };

  return (
    <div className="space-y-3.5">
      <Slider
        label={t.dimensionsPanel.width}
        value={dimensions.width}
        min={50}
        max={420}
        step={5}
        displayValue={fmt(dimensions.width)}
        onChange={(v) => setDim('width', v)}
      />

      <Slider
        label={t.dimensionsPanel.height}
        value={dimensions.height}
        min={35}
        max={125}
        step={1}
        displayValue={fmt(dimensions.height)}
        onChange={(v) => setDim('height', v)}
      />

      <Slider
        label={t.dimensionsPanel.depth}
        value={dimensions.depth}
        min={35}
        max={120}
        step={1}
        displayValue={fmt(dimensions.depth)}
        onChange={(v) => setDim('depth', v)}
      />

      {structureStyle === 'counter' && (
        <Slider
          label={t.dimensionsPanel.baseHeight}
          value={dimensions.baseHeight}
          min={4}
          max={22}
          step={1}
          displayValue={fmt(dimensions.baseHeight)}
          onChange={(v) => setDim('baseHeight', v)}
        />
      )}
    </div>
  );
}
