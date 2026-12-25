interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  swatches?: string[];
}

export function ColorPicker({
  label,
  value,
  onChange,
  swatches,
}: ColorPickerProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-[var(--text-secondary)]">{label}</span>
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)] uppercase">
            {value}
          </span>
          <label className="relative w-10 h-8 lg:w-7 lg:h-6 rounded border border-[var(--border-input)] overflow-hidden cursor-pointer shrink-0">
            <span
              className="block w-full h-full"
              style={{ backgroundColor: value }}
            />
            <input
              type="color"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer"
              aria-label={label}
            />
          </label>
        </div>
      </div>

      {swatches && swatches.length > 0 && (
        <div className="flex items-center gap-2 lg:gap-1.5 flex-wrap">
          {swatches.map((hex) => {
            const active = hex.toLowerCase() === value.toLowerCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => onChange(hex)}
                aria-label={`Select color ${hex}`}
                className={`w-8 h-8 lg:w-5 lg:h-5 rounded-sm border transition-transform ${
                  active
                    ? 'border-[var(--accent-border)] scale-110 ring-1 ring-[var(--accent-border)]'
                    : 'border-[var(--border-input)] hover:border-[var(--border-strong)]'
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
