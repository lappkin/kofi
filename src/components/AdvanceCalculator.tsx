import { useCallback, useRef } from 'react';
import { AssetIcon } from './AssetIcon';
import { icons } from './icons';
import { RangeSlider } from './ui/RangeSlider';
import { usePrototype } from '@/state/PrototypeContext';
import { Currency } from './Currency';
import { formatNumber, parseLooseNumber } from '@/lib/format';
import {
  BALANCED_MAX_SHARE,
  BALANCED_MIN_SHARE,
  MIN_ADVANCE_AMOUNT,
} from '@/lib/financialCalculations';

const QUARTERS = [1, 2, 3, 4] as const;

function quarterLabel(q: number): string {
  if (q === 1) return '1 квартал';
  return `${q} квартала`;
}

export function AdvanceCalculator() {
  const {
    amountInput,
    setAmountInput,
    months,
    setMonths,
    method,
    setMethod,
    balancedShare,
    setBalancedShare,
    deferralQuarters,
    setDeferralQuarters,
    summary,
    calculationStatus,
  } = usePrototype();

  const parsed = parseLooseNumber(amountInput);
  const canSlideAmount = summary.maxAmount >= MIN_ADVANCE_AMOUNT;
  const sliderValue =
    parsed !== null && Number.isFinite(parsed)
      ? Math.min(summary.maxAmount, Math.max(MIN_ADVANCE_AMOUNT, parsed))
      : MIN_ADVANCE_AMOUNT;
  const amountError =
    calculationStatus === 'error' ? null : summary.validation.ok ? null : summary.validation.error;
  // Only structural calc changes show loading; amount/share stay interactive for live slider sync.
  const disabled = calculationStatus === 'loading';
  const selectedQuarters = Math.min(4, Math.max(1, Math.round(months / 3)));

  // Stable handlers so RangeSlider does not reset pointer/animation logic on parent re-renders.
  const setAmountInputRef = useRef(setAmountInput);
  setAmountInputRef.current = setAmountInput;
  const onAmountSlide = useCallback((value: number) => {
    setAmountInputRef.current(formatNumber(value));
  }, []);
  const onShareSlide = useCallback(
    (value: number) => {
      setBalancedShare(value);
    },
    [setBalancedShare],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-[16px] bg-white p-6">
        <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Условия</h2>

        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="advance-amount" className="text-[15px] font-medium leading-[22px] text-ink">
              Сумма аванса
            </label>
            <div
              className={`flex h-12 w-[240px] shrink-0 items-center justify-between rounded-[10px] border bg-surface px-4 ${
                amountError ? 'border-danger' : 'border-border'
              }`}
            >
              <input
                id="advance-amount"
                inputMode="decimal"
                disabled={disabled}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                onBlur={() => {
                  const n = parseLooseNumber(amountInput);
                  if (n !== null) setAmountInput(formatNumber(Math.round(n)));
                }}
                className="w-full min-w-0 bg-transparent text-[20px] font-semibold leading-7 text-ink outline-none disabled:cursor-not-allowed disabled:text-soft"
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? 'advance-amount-error' : undefined}
              />
              <span className="shrink-0 pl-2 text-[18px] font-medium leading-[25px] text-muted">₽</span>
            </div>
          </div>
          <RangeSlider
            min={MIN_ADVANCE_AMOUNT}
            max={canSlideAmount ? summary.maxAmount : MIN_ADVANCE_AMOUNT}
            step={1}
            value={canSlideAmount ? sliderValue : MIN_ADVANCE_AMOUNT}
            disabled={disabled || !canSlideAmount}
            ariaLabel="Сумма аванса"
            onChange={onAmountSlide}
          />
          <div className="flex justify-between text-[14px] leading-[17px] text-muted">
            <Currency value={MIN_ADVANCE_AMOUNT} />
            <Currency value={summary.maxAmount} />
          </div>
          {amountError && (
            <p id="advance-amount-error" className="text-[14px] leading-[18px] text-danger">
              {amountError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex h-6 items-start justify-between gap-3">
            <p className="text-[15px] font-medium leading-[22px] text-ink">Расчётный период</p>
            <p className="text-[15px] font-medium leading-[22px] text-brand">
              {selectedQuarters} кв.
            </p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Расчётный период">
            {QUARTERS.map((q) => {
              const selected = selectedQuarters === q;
              return (
                <button
                  key={q}
                  type="button"
                  disabled={disabled}
                  onClick={() => setMonths(q * 3)}
                  className={`flex h-[38px] items-center justify-center rounded-[8px] px-3 text-[14px] font-semibold leading-5 transition-colors ${
                    selected
                      ? 'bg-brand text-white'
                      : 'border border-border bg-white text-ink hover:bg-[#F2F3F5]'
                  }`}
                >
                  {quarterLabel(q)}
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-[14px] leading-[19px] text-muted">
            При сокращении расчётного периода максимально доступная сумма аванса уменьшается
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-[16px] bg-white p-6">
        <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Способ погашения</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <MethodCard
            selected={method === 'fast'}
            title="Быстрое погашение"
            description="100% будущих стриминговых доходов направляются на погашение аванса"
            onSelect={() => setMethod('fast')}
            disabled={disabled}
          />
          <MethodCard
            selected={method === 'balanced'}
            title="Сбалансированное погашение"
            description="Выберите, какую часть доходов направлять на погашение"
            onSelect={() => {
              setMethod('balanced');
              setBalancedShare(50);
            }}
            disabled={disabled}
          />
        </div>
        {method === 'balanced' && (
          <div>
            <div className="flex items-center justify-between text-[14px] font-medium leading-5">
              <p className="text-ink">На погашение аванса</p>
              <p className="text-brand">{balancedShare} %</p>
            </div>
            <RangeSlider
              min={BALANCED_MIN_SHARE}
              max={BALANCED_MAX_SHARE}
              step={1}
              value={balancedShare}
              disabled={disabled}
              ariaLabel="Доля доходов на погашение"
              onChange={onShareSlide}
            />
            <div className="mt-1 flex justify-between text-[14px] leading-[17px] text-[#9D9D9C]">
              <span>{BALANCED_MIN_SHARE}%</span>
              <span>{BALANCED_MAX_SHARE}%</span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 overflow-hidden">
          <div className="h-px bg-border" />
          <p className="text-[14px] font-normal leading-5 text-ink">Отсрочка платежа на 1 квартал</p>
          <div className="flex items-start gap-6" role="radiogroup" aria-label="Отсрочка платежа">
            <DeferralRadio
              label="Да"
              selected={deferralQuarters === 1}
              disabled={disabled}
              onSelect={() => setDeferralQuarters(1)}
            />
            <DeferralRadio
              label="Нет"
              selected={deferralQuarters === 0}
              disabled={disabled}
              onSelect={() => setDeferralQuarters(0)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MethodCard({
  selected,
  title,
  description,
  onSelect,
  disabled,
}: {
  selected: boolean;
  title: string;
  description: string;
  onSelect: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={`flex h-full min-h-24 items-start gap-3 rounded-[12px] p-4 text-left ${
        selected
          ? 'border-[1.5px] border-brand bg-brandtint'
          : 'border border-border bg-white'
      }`}
    >
      <AssetIcon src={selected ? icons.radioOn : icons.radioOff} alt="" />
      <span>
        <span className="block text-[15px] font-semibold leading-[21px] text-ink">{title}</span>
        <span className="mt-1 block text-[14px] leading-[18px] text-muted">{description}</span>
      </span>
    </button>
  );
}

function DeferralRadio({
  label,
  selected,
  onSelect,
  disabled,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className="inline-flex items-center gap-2 text-[16px] font-normal leading-6 text-black disabled:opacity-50"
    >
      <AssetIcon src={selected ? icons.radioOn : icons.radioOff} alt="" />
      {label}
    </button>
  );
}
