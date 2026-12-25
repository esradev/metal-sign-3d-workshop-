import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { CountertopProfile } from '@/src/types/furniture';

const PROFILE_KEYS: CountertopProfile[] = [
  'chamfered',
  'straight',
  'polygonal',
  'hexagonal',
  'octagonal',
];

export function CountertopPanel() {
  const dimensions = useConfiguratorStore((s) => s.config.dimensions);
  const geometry = useConfiguratorStore((s) => s.config.geometry);
  const unit = useConfiguratorStore((s) => s.unit);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const { t } = useTranslation();

  const fmt = (cm: number) => formatCmValue(cm, unit, t.units);

  return (
    <div className="space-y-3.5">
      <div className="space-y-1.5">
        <span className="block text-xs text-[var(--text-secondary)]">
          {t.countertopPanel.topProfile}
        </span>
        <div className="grid grid-cols-3 gap-1">
          {PROFILE_KEYS.map((profile) => {
            const active = geometry.countertopProfile === profile;
            return (
              <button
                key={profile}
                type="button"
                onClick={() =>
                  updateConfig((draft) => {
                    draft.geometry.countertopProfile = profile;
                    return draft;
                  })
                }
                className={`py-1.5 px-1.5 text-[11px] font-medium rounded border transition-colors truncate ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.countertopPanel.profiles[profile]}
              </button>
            );
          })}
        </div>
      </div>

      <Slider
        label={t.countertopPanel.slabThickness}
        value={dimensions.countertopThickness}
        min={2}
        max={10}
        step={0.5}
        displayValue={fmt(dimensions.countertopThickness)}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.dimensions.countertopThickness = v;
            return draft;
          })
        }
      />

      <Slider
        label={t.countertopPanel.frontOverhang}
        value={dimensions.countertopOverhang}
        min={0}
        max={18}
        step={1}
        displayValue={fmt(dimensions.countertopOverhang)}
        onChange={(v) =>
          updateConfig((draft) => {
            draft.dimensions.countertopOverhang = v;
            return draft;
          })
        }
      />
    </div>
  );
}
