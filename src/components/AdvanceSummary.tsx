import type { ReactNode } from 'react';
import { AssetIcon } from './AssetIcon';
import { icons } from './icons';
import { Button } from './ui/Button';
import { RevenueDistribution } from './RevenueDistribution';
import { formatNumber, formatDailyRate, formatCurrency } from '@/lib/format';
import { deferralLabel as formatDeferralLabel } from '@/lib/advanceDetail';
import type { CalculatorSummary } from '@/lib/financialCalculations';

export function AdvanceSummary({
  summary,
  loading,
  failed,
  onContinue,
  onRetry,
  continueLabel = 'Продолжить',
  continueHint,
}: {
  summary: CalculatorSummary;
  loading?: boolean;
  failed?: boolean;
  onContinue: () => void;
  onRetry: () => void;
  continueLabel?: string;
  continueHint?: string;
}) {
  const amountLabel =
    summary.amount == null || !Number.isFinite(summary.amount) ? null : formatNumber(summary.amount);
  const deferralValue = formatDeferralLabel(summary.deferralQuarters);
  const periodQuarters = Math.max(1, Math.round(summary.months / 3));

  return (
    <section className="rounded-[16px] bg-white p-6 lg:sticky lg:top-6">
      <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Итоговые условия</h2>

      {loading ? (
        <SummarySkeleton />
      ) : failed ? (
        <div className="mt-5 space-y-4">
          <p className="text-[14px] leading-5 text-muted">
            Не удалось рассчитать условия. Попробуйте ещё раз.
          </p>
          <Button variant="secondary" className="h-10 w-full" onClick={onRetry}>
            Повторить расчёт
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <p className="text-[14px] leading-5 text-muted">Получите на счёт</p>
              {amountLabel === null ? (
                <p className="text-[40px] font-semibold leading-[50px] text-ink">—</p>
              ) : (
                <p className="flex items-center gap-2 whitespace-nowrap text-ink">
                  <span className="text-[40px] font-semibold leading-[50px]">{amountLabel}</span>
                  <span className="text-[32px] font-medium leading-10">₽</span>
                </p>
              )}
            </div>

            <dl className="flex flex-col gap-3 text-[14px] leading-5">
              <SummaryRow
                label="Вернёте ориентировочно"
                value={summary.totalReturn == null ? '—' : formatCurrency(summary.totalReturn)}
              />
              <SummaryRow
                label="Из них проценты"
                value={summary.commission == null ? '—' : formatCurrency(summary.commission)}
              />
              <SummaryRow label="Расчётный период" value={`${periodQuarters} кв.`} />
              <SummaryRow
                label="Ставка"
                value={`${formatDailyRate(summary.dailyRatePercent)} в день`}
              />
              <SummaryRow label="Отсрочка платежа" value={deferralValue} />
              <SummaryRow
                label={
                  <span className="inline-block max-w-[196px]">Ожидаемая дата первого платежа</span>
                }
                value={summary.firstPaymentDate}
              />
              <SummaryRow
                label={
                  <span className="inline-block max-w-[196px]">Ожидаемая дата погашения</span>
                }
                value={summary.expectedRepaymentDate}
              />
            </dl>

            <div className="h-px bg-border" />

            <RevenueDistribution
              repaymentShare={summary.repaymentShare}
              userShare={summary.userShare}
              repaymentAmount={summary.example.repaymentAmount}
              userAmount={summary.example.userAmount}
            />

            <div className="rounded-[12px] bg-bg px-3.5 py-3 text-[14px] leading-[19px] text-muted">
              Фактический срок погашения и итоговые проценты зависят от ваших будущих стриминговых
              доходов. Расчётные значения могут измениться.
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <ContractTemplateLink />
            <Button
              className="h-14 min-h-[56px] w-full rounded-[16px] bg-[#2C1249] text-[14px] font-semibold leading-5 hover:bg-[#24103c]"
              disabled={!summary.canContinue}
              onClick={onContinue}
            >
              {continueLabel}
            </Button>
            {continueHint ? (
              <p className="text-[14px] leading-[17px] text-[#9D9D9C]">{continueHint}</p>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}

function ContractTemplateLink() {
  return (
    <a
      href="#/new-advance"
      className="flex w-full items-start justify-between border-b border-[#9d9d9c26] py-2"
      onClick={(e) => {
        e.preventDefault();
      }}
      aria-label="Скачать шаблон договора (PDF)"
    >
      <span className="flex items-start gap-3">
        <AssetIcon src={icons.file24} alt="" />
        <span className="flex flex-col gap-0.5">
          <span className="text-[16px] font-normal leading-6 text-black">Шаблон договора</span>
          <span className="text-[13px] leading-4 text-[#9D9D9C]">PDF</span>
        </span>
      </span>
      <span className="inline-flex size-6 shrink-0 items-center justify-center">
        <AssetIcon src={icons.download20} alt="" />
      </span>
    </a>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: ReactNode;
  value: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-track/80 ${className}`.trim()} />;
}

function SummarySkeleton() {
  return (
    <div className="mt-5" aria-busy="true" aria-live="polite">
      <span className="sr-only">Считаем условия по выбранным параметрам…</span>
      <SkeletonBlock className="h-5 w-24" />
      <SkeletonBlock className="mt-2 h-12 w-48" />
      <div className="mt-5 space-y-3">
        <div className="flex justify-between gap-4">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-5 w-24" />
        </div>
        <div className="flex justify-between gap-4">
          <SkeletonBlock className="h-5 w-32" />
          <SkeletonBlock className="h-5 w-20" />
        </div>
        <div className="flex justify-between gap-4">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-5 w-16" />
        </div>
        <div className="flex justify-between gap-4">
          <SkeletonBlock className="h-5 w-16" />
          <SkeletonBlock className="h-5 w-28" />
        </div>
        <div className="flex justify-between gap-4">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-5 w-40" />
        </div>
      </div>
      <div className="my-4 h-px bg-border" />
      <SkeletonBlock className="h-5 w-56" />
      <SkeletonBlock className="mt-3 h-1.5 w-full rounded-[3px]" />
      <div className="mt-3 flex justify-between gap-4">
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-7 w-14" />
          <SkeletonBlock className="h-4 w-24" />
        </div>
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-7 w-14" />
          <SkeletonBlock className="h-4 w-28" />
        </div>
      </div>
      <SkeletonBlock className="mt-3 h-12 w-full rounded-[12px]" />
      <SkeletonBlock className="mt-4 h-10 w-full" />
      <SkeletonBlock className="mt-3 h-14 w-full rounded-[16px]" />
    </div>
  );
}
