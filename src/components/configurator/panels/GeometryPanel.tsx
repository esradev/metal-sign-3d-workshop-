import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';

export function GeometryPanel() {
  const geometry = useConfiguratorStore((s) => s.config.geometry);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const { t } = useTranslation();

  return (
    <div className="space-y-3.5">
      <SegmentedControl
        label={t.geometryPanel.foldTessellation}
        value={String(geometry.foldComplexity)}
        options={[
          { value: '1', label: t.geometryPanel.origamiPlanes },
          { value: '2', label: t.geometryPanel.crystallineFacets },
        ]}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.foldComplexity = Number(v);
            return draft;
          })
        }
      />

      <SegmentedControl
        label={t.geometryPanel.facadePattern}
        value={geometry.facadePattern ?? 'zigzag'}
        options={[
          { value: 'zigzag', label: t.geometryPanel.zigzag },
          { value: 'wave', label: t.geometryPanel.wave },
          { value: 'modular', label: t.geometryPanel.modular },
        ]}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.facadePattern = v;
            return draft;
          })
        }
      />

      <Slider
        label={t.geometryPanel.asymmetry}
        value={geometry.asymmetry}
        min={0}
        max={100}
        step={2}
        unit="%"
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.asymmetry = v;
            return draft;
          })
        }
      />

      <Slider
        label={t.geometryPanel.frontRake}
        value={geometry.frontRakeDeg}
        min={-10}
        max={15}
        step={1}
        unit={t.units.deg}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.frontRakeDeg = v;
            return draft;
          })
        }
      />

      <Slider
        label={t.geometryPanel.cornerBevel}
        value={geometry.cornerBevelMm}
        min={0}
        max={16}
        step={1}
        unit={t.units.mm}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.geometry.cornerBevelMm = v;
            return draft;
          })
        }
      />
    </div>
  );
}
