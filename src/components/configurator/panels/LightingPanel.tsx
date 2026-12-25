import { ColorPicker } from '@/src/components/ui/ColorPicker';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { LEDColorPreset, LEDPosition } from '@/src/types/furniture';

const LED_POSITION_KEYS: LEDPosition[] = [
  'under-base',
  'under-counter',
  'base-and-counter',
  'panel-seams',
];

export function LightingPanel() {
  const led = useConfiguratorStore((s) => s.config.led);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const { t } = useTranslation();

  const LED_TEMPS: Array<{ id: LEDColorPreset; label: string; color: string }> = [
    { id: 'warm-white', label: t.lightingPanel.warmWhite, color: '#FFB56B' },
    { id: 'neutral-white', label: t.lightingPanel.neutralWhite, color: '#F4F1EA' },
    { id: 'cool-white', label: t.lightingPanel.coolWhite, color: '#CFE4FF' },
  ];

  return (
    <div className="space-y-3.5">
      <label className="flex items-center justify-between gap-2 cursor-pointer">
        <span className="text-xs font-medium text-[var(--text-primary)]">
          {t.lightingPanel.integratedLed}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={led.enabled}
          onClick={() =>
            updateConfig((draft) => {
              draft.led.enabled = !draft.led.enabled;
              return draft;
            })
          }
          className={`w-10 h-5 rounded-full transition-colors p-0.5 ${
            led.enabled ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
          }`}
        >
          <span
            className={`block w-4 h-4 rounded-full bg-[var(--bg-sidebar)] transition-transform ${
              led.enabled
                ? 'ltr:translate-x-5 rtl:-translate-x-5'
                : 'translate-x-0'
            }`}
          />
        </button>
      </label>

      {led.enabled && (
        <>
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-secondary)]">
              {t.lightingPanel.ledPlacement}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {LED_POSITION_KEYS.map((pos) => {
                const active = led.position === pos;
                return (
                  <button
                    key={pos}
                    type="button"
                    onClick={() =>
                      updateConfig((draft) => {
                        draft.led.position = pos;
                        return draft;
                      })
                    }
                    className={`py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.lightingPanel.positions[pos]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-secondary)]">
              {t.lightingPanel.colorTemp}
            </span>
            <div className="grid grid-cols-3 gap-1">
              {LED_TEMPS.map((temp) => {
                const active = led.colorPreset === temp.id;
                return (
                  <button
                    key={temp.id}
                    type="button"
                    onClick={() =>
                      updateConfig((draft) => {
                        draft.led.colorPreset = temp.id;
                        draft.led.color = temp.color;
                        return draft;
                      })
                    }
                    className={`py-1.5 px-1.5 text-[11px] rounded border transition-colors truncate ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {temp.label}
                  </button>
                );
              })}
            </div>
          </div>

          <ColorPicker
            label={t.lightingPanel.rgbColor}
            value={led.color}
            onChange={(hex) =>
              updateConfig((draft) => {
                draft.led.colorPreset = 'custom';
                draft.led.color = hex;
                return draft;
              })
            }
            swatches={['#FFB56B', '#F4F1EA', '#CFE4FF', '#FF8E53', '#6EE7B7', '#60A5FA']}
          />

          <Slider
            label={t.lightingPanel.intensity}
            value={led.intensity}
            min={0.2}
            max={3.0}
            step={0.1}
            displayValue={`${Math.round(led.intensity * 100)}%`}
            onChange={(v) =>
              updateConfig((draft) => {
                draft.led.intensity = v;
                return draft;
              })
            }
          />

          <Slider
            label={t.lightingPanel.stripWidth}
            value={led.stripWidthMm}
            min={8}
            max={40}
            step={2}
            unit={t.units.mm}
            onChange={(v) =>
              updateConfig((draft) => {
                draft.led.stripWidthMm = v;
                return draft;
              })
            }
          />
        </>
      )}
    </div>
  );
}
