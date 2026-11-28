import { ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { RevenueDistribution } from './RevenueDistribution';
import { formatNumber, formatDailyRate } from '@/lib/format';
import type { CalculatorSummary, RepaymentMethod } from '@/lib/financialCalculations';

const METHOD_LABEL: Record<RepaymentMethod, string> = {
  fast: 'Быстрое погашение',
  balanced: 'Сбалансированное погашение',
};

export function AdvanceSummary({
  summary,
  loading,
  failed,
  onContinue,
  onRetry,
}: {
  summary: CalculatorSummary;
  loading?: boolean;
  failed?: boolean;
  onContinue: () => void;
  onRetry: () => void;
}) {
  const amountLabel =
    summary.amount == null || !Number.isFinite(summary.amount) ? null : formatNumber(summary.amount);

  return (
    <Card className="lg:sticky lg:top-6" padding="px-7 py-6">
      <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Ваши условия</h2>

      {loading ? (
        <SummarySkeleton />
      ) : failed ? (
        <div className="mt-6 space-y-4">
          <p className="text-[14px] leading-5 text-muted">
            Не удалось рассчитать условия. Попробуйте ещё раз.
          </p>
          <Button variant="secondary" className="h-10 w-full" onClick={onRetry}>
            Повторить расчёт
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <p className="text-[14px] leading-5 text-muted">Вы получите</p>
            {amountLabel === null ? (
              <p className="text-[40px] font-semibold leading-[50px] text-ink">—</p>
            ) : (
              <p className="whitespace-nowrap text-ink">
                <span className="text-[40px] font-semibold leading-[50px]">{amountLabel}</span>
                <span className="text-[32px] font-medium leading-10">{'\u00A0'}₽</span>
              </p>
            )}
          </div>
          <dl className="mt-4 space-y-3 text-[14px] leading-5">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Расчётный период</dt>
              <dd className="font-medium">{summary.months} мес.</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Ставка</dt>
              <dd className="font-medium">{formatDailyRate(summary.dailyRatePercent)} в день</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Способ погашения</dt>
              <dd className="text-right font-medium">{METHOD_LABEL[summary.method]}</dd>
            </div>
          </dl>
          <div className="my-4 h-px bg-border" />
          <RevenueDistribution
            repaymentShare={summary.repaymentShare}
            userShare={summary.userShare}
            repaymentAmount={summary.example.repaymentAmount}
            userAmount={summary.example.userAmount}
          />
          <div className="mt-4 rounded-[10px] bg-bg px-3.5 py-3 text-[14px] leading-[19px] text-muted">
            Фактический срок погашения и итоговая комиссия зависят от ваших будущих стриминговых доходов.
            Расчётные значения могут измениться.
          </div>
          <Button className="mt-4 w-full" disabled={!summary.canContinue} onClick={onContinue}>
            Продолжить оформление <ArrowRight className="size-[18px]" strokeWidth={1.75} />
          </Button>
          <p className="mt-3 text-[14px] leading-[17px] text-muted">
            На следующем этапе вы сможете проверить данные. Это ещё не подтверждение выдачи аванса.
          </p>
        </>
      )}
    </Card>
  );
}

function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-track/80 ${className}`.trim()} />;
}

function SummarySkeleton() {
  return (
    <div className="mt-4" aria-busy="true" aria-live="polite">
      <span className="sr-only">Считаем условия по выбранным параметрам…</span>
      <SkeletonBlock className="h-5 w-24" />
      <SkeletonBlock className="mt-2 h-12 w-48" />
      <div className="mt-4 space-y-3">
        <div className="flex justify-between gap-4">
          <SkeletonBlock className="h-5 w-32" />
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
      <SkeletonBlock className="mt-3 h-2.5 w-full rounded-[5px]" />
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
      <SkeletonBlock className="mt-3 h-12 w-full" />
      <SkeletonBlock className="mt-4 h-[52px] w-full rounded-[10px]" />
      <SkeletonBlock className="mt-4 h-12 w-full rounded-[10px]" />
      <SkeletonBlock className="mt-3 h-4 w-full" />
    </div>
  );
}
