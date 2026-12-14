import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

type Props = {
  min: number;
  max: number;
  step?: number;
  value: number;
  disabled?: boolean;
  ariaLabel: string;
  onChange: (value: number) => void;
};

const ANIM_MS = 180;

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function snapToStep(raw: number, min: number, max: number, step: number) {
  if (!Number.isFinite(step) || step <= 0) return clamp(raw, min, max);
  const snapped = Math.round((raw - min) / step) * step + min;
  // Avoid float drift (e.g. 0.1 steps) while keeping integer ranges exact.
  const precision = step < 1 ? Math.ceil(-Math.log10(step)) + 1 : 0;
  const rounded = precision > 0 ? Number(snapped.toFixed(precision)) : snapped;
  return clamp(rounded, min, max);
}

export function RangeSlider({ min, max, step = 1, value, disabled, ariaLabel, onChange }: Props) {
  const usable = Number.isFinite(min) && Number.isFinite(max) && max >= min;
  const safeMin = usable ? min : 0;
  const safeMax = usable ? max : 0;
  const isDisabled = Boolean(disabled || !usable);
  const clamped = usable ? clamp(value, safeMin, safeMax) : 0;

  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const animateTimerRef = useRef<number | null>(null);
  const latestValueRef = useRef(clamped);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [visualValue, setVisualValue] = useState(clamped);
  const [animate, setAnimate] = useState(false);

  const clearAnimateTimer = () => {
    if (animateTimerRef.current != null) {
      window.clearTimeout(animateTimerRef.current);
      animateTimerRef.current = null;
    }
  };

  const enableAnimateBriefly = useCallback(() => {
    clearAnimateTimer();
    setAnimate(true);
    animateTimerRef.current = window.setTimeout(() => {
      setAnimate(false);
      animateTimerRef.current = null;
    }, ANIM_MS);
  }, []);

  // Controlled value → animate thumb/fill when not dragging (text field, external updates).
  useEffect(() => {
    if (draggingRef.current) return;
    if (clamped === latestValueRef.current) return;
    enableAnimateBriefly();
    latestValueRef.current = clamped;
    setVisualValue(clamped);
  }, [clamped, enableAnimateBriefly]);

  useEffect(() => () => clearAnimateTimer(), []);

  const ratio =
    !usable || safeMax === safeMin ? 0 : ((visualValue - safeMin) / (safeMax - safeMin)) * 100;

  const valueFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return latestValueRef.current;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return latestValueRef.current;
      const t = clamp((clientX - rect.left) / rect.width, 0, 1);
      const raw = safeMin + t * (safeMax - safeMin);
      return snapToStep(raw, safeMin, safeMax, step);
    },
    [safeMin, safeMax, step],
  );

  const commitValue = useCallback(
    (next: number, withAnimation: boolean) => {
      if (withAnimation) enableAnimateBriefly();
      else {
        clearAnimateTimer();
        setAnimate(false);
      }
      const prev = latestValueRef.current;
      latestValueRef.current = next;
      setVisualValue(next);
      if (next !== prev) onChangeRef.current(next);
    },
    [enableAnimateBriefly],
  );

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    event.preventDefault();
    const target = event.target as HTMLElement;
    const fromThumb = target.dataset.thumb === 'true';
    const next = valueFromClientX(event.clientX);

    // Track / available-point click: animate to value. Thumb grab: no transition (follow pointer).
    draggingRef.current = true;
    commitValue(next, !fromThumb);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || isDisabled) return;
    const next = valueFromClientX(event.clientX);
    if (next === latestValueRef.current) return;
    // Never animate while dragging — transition would lag behind the pointer.
    clearAnimateTimer();
    setAnimate(false);
    latestValueRef.current = next;
    setVisualValue(next);
    onChangeRef.current(next);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (isDisabled || !usable) return;
    const span = safeMax - safeMin;
    const big = Math.max(step, span / 10);
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next = snapToStep(visualValue - step, safeMin, safeMax, step);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        next = snapToStep(visualValue + step, safeMin, safeMax, step);
        break;
      case 'Home':
        next = safeMin;
        break;
      case 'End':
        next = safeMax;
        break;
      case 'PageDown':
        next = snapToStep(visualValue - big, safeMin, safeMax, step);
        break;
      case 'PageUp':
        next = snapToStep(visualValue + big, safeMin, safeMax, step);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next !== visualValue) commitValue(next, true);
  };

  const transition = animate
    ? `width ${ANIM_MS}ms ease-out, left ${ANIM_MS}ms ease-out`
    : 'none';

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={isDisabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={safeMin}
      aria-valuemax={safeMax}
      aria-valuenow={visualValue}
      aria-disabled={isDisabled || undefined}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`relative h-6 w-full touch-none select-none ${
        isDisabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
      }`}
    >
      {/* Track */}
      <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-[3px] bg-[#e9e6ed]" />
      {/* Filled portion */}
      <div
        className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-[3px] bg-[#351747]"
        style={{ width: `${ratio}%`, transition }}
      />
      {/* Thumb */}
      <div
        data-thumb="true"
        className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-[#351747] bg-white shadow-[0_0_0_1px_rgba(53,23,71,0.08)]"
        style={{ left: `${ratio}%`, transition }}
      />
    </div>
  );
}
