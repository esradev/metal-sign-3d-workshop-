import { Minus, Plus } from 'lucide-react';

interface NumberInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

export function NumberInput({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: NumberInputProps) {
  const clamp = (v: number) => Math.max(min, Math.min(max, v));

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-[var(--text-secondary)] truncate">{label}</span>
      <div className="flex items-center border border-[var(--border-input)] bg-[var(--bg-input)] rounded shrink-0">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="px-2.5 py-2 lg:px-2 lg:py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 transition-colors"
        >
          <Minus className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
        </button>
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) onChange(clamp(parsed));
          }}
          className="w-12 bg-transparent text-center text-xs font-mono-tabular text-[var(--text-input)] focus:outline-none py-1.5 lg:py-1"
        />
        {unit && (
          <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)] pe-1">
            {unit}
          </span>
        )}
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="px-2.5 py-2 lg:px-2 lg:py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 transition-colors"
        >
          <Plus className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
        </button>
      </div>
    </div>
  );
}
