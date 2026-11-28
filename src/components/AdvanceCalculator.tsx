import { AssetIcon } from './AssetIcon';
import { Card } from './ui/Card';
import { icons } from './icons';
import { RangeSlider } from './ui/RangeSlider';
import { usePrototype } from '@/state/PrototypeContext';
import { Currency } from './Currency';
import { formatNumber, parseLooseNumber } from '@/lib/format';
import {
  BALANCED_MAX_SHARE,
  BALANCED_MIN_SHARE,
  MIN_ADVANCE_AMOUNT,
  MAX_MONTHS,
  MIN_MONTHS,
} from '@/lib/financialCalculations';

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
    summary,
    scenario,
  } = usePrototype();

  const parsed = parseLooseNumber(amountInput);
  const canSlideAmount = summary.maxAmount >= MIN_ADVANCE_AMOUNT;
  const sliderValue =
    parsed !== null && Number.isFinite(parsed)
      ? Math.min(summary.maxAmount, Math.max(MIN_ADVANCE_AMOUNT, parsed))
      : MIN_ADVANCE_AMOUNT;
  const amountError = summary.validation.ok ? null : summary.validation.error;
  const disabled = scenario === 'calculator-loading';

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Параметры аванса</h2>
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="advance-amount" className="text-[15px] font-medium leading-[22px] text-ink">
              Сумма аванса
            </label>
            <div
              className={`flex h-12 w-[240px] items-center justify-between whitespace-nowrap rounded-[10px] border bg-white px-4 ${
                amountError ? 'border-red-400' : 'border-border'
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
                className="w-full bg-transparent text-[20px] font-semibold leading-7 text-ink outline-none"
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? 'advance-amount-error' : undefined}
              />
              <span className="pl-2 text-[18px] font-medium leading-[25px] text-muted">₽</span>
            </div>
          </div>
          <div className="mt-2">
            <RangeSlider
              min={MIN_ADVANCE_AMOUNT}
              max={canSlideAmount ? summary.maxAmount : MIN_ADVANCE_AMOUNT}
              step={1}
              value={canSlideAmount ? sliderValue : MIN_ADVANCE_AMOUNT}
              disabled={disabled || !canSlideAmount}
              ariaLabel="Сумма аванса"
              onChange={(value) => setAmountInput(formatNumber(value))}
            />
          </div>
          <div className="mt-1 flex justify-between text-[14px] leading-[17px] text-muted">
            <Currency value={MIN_ADVANCE_AMOUNT} />
            <Currency value={summary.maxAmount} />
          </div>
          {amountError && (
            <p id="advance-amount-error" className="mt-2 text-[13px] text-red-600">
              {amountError}
            </p>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-medium leading-[22px] text-ink">Расчётный период</p>
            <p className="text-[15px] font-medium leading-[22px] text-brand">{months} мес.</p>
          </div>
          <RangeSlider
            min={MIN_MONTHS}
            max={MAX_MONTHS}
            step={1}
            value={months}
            disabled={disabled}
            ariaLabel="Расчётный период в месяцах"
            onChange={setMonths}
          />
          <div className="mt-1 flex justify-between text-[14px] leading-[17px] text-muted">
            <span>1 месяц</span>
            <span>12 месяцев</span>
          </div>
          <p className="mt-1 text-[14px] leading-[19px] text-muted">
            При сокращении периода максимальная доступная сумма аванса уменьшается
          </p>
        </div>
      </Card>

      <Card>
        <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Способ погашения</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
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
            onSelect={() => setMethod('balanced')}
            disabled={disabled}
          />
        </div>
        {method === 'balanced' && (
          <div className="mt-4">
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
              onChange={setBalancedShare}
            />
            <div className="mt-1 flex justify-between text-[14px] leading-[17px] text-muted">
              <span>30%</span>
              <span>100%</span>
            </div>
          </div>
        )}
      </Card>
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
      className={`flex h-full min-h-24 items-start gap-3 rounded-xl p-4 text-left ${
        selected ? 'border-[1.5px] border-brand bg-brandtint' : 'border border-border bg-white'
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
