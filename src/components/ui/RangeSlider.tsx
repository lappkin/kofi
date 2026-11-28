type Props = {
  min: number;
  max: number;
  step?: number;
  value: number;
  disabled?: boolean;
  ariaLabel: string;
  onChange: (value: number) => void;
};

export function RangeSlider({ min, max, step = 1, value, disabled, ariaLabel, onChange }: Props) {
  const usable = Number.isFinite(min) && Number.isFinite(max) && max >= min;
  const safeMin = usable ? min : 0;
  const safeMax = usable ? max : 0;
  const clamped = usable ? Math.min(safeMax, Math.max(safeMin, value)) : 0;
  const ratio = !usable || safeMax === safeMin ? 0 : ((clamped - safeMin) / (safeMax - safeMin)) * 100;
  const track = `linear-gradient(to right, #351747 0%, #351747 ${ratio}%, #E9E6ED ${ratio}%, #E9E6ED 100%)`;

  return (
    <input
      type="range"
      min={safeMin}
      max={safeMax}
      step={step}
      value={clamped}
      disabled={disabled || !usable}
      aria-label={ariaLabel}
      aria-valuemin={safeMin}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full"
      style={{ ['--range-track' as string]: track }}
    />
  );
}
