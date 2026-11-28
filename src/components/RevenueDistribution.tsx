import { Currency } from './Currency';
import { formatPercent } from '@/lib/format';
import { EXAMPLE_REVENUE } from '@/lib/financialCalculations';

export function RevenueDistribution({
  repaymentShare,
  userShare,
  repaymentAmount,
  userAmount,
}: {
  repaymentShare: number;
  userShare: number;
  repaymentAmount: number;
  userAmount: number;
}) {
  const repay = Number.isFinite(repaymentShare) ? Math.min(100, Math.max(0, repaymentShare)) : 0;

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-[14px] font-medium leading-5 text-ink">Будущие стриминговые доходы</p>
      <div className="flex h-2.5 w-full overflow-hidden rounded-[5px] bg-green">
        <div className="h-full bg-brand" style={{ width: `${repay}%` }} />
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[20px] font-medium leading-7 text-brand">{formatPercent(repay)}</p>
          <p className="text-[14px] leading-[19px] text-muted">На погашение</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[20px] font-medium leading-7 text-greentext">{formatPercent(userShare)}</p>
          <p className="text-[14px] leading-[19px] text-muted">Ваша доля доходов</p>
        </div>
      </div>
      <p className="text-[13px] leading-[18px] text-muted">
        Например, при доходе <Currency value={EXAMPLE_REVENUE} /> на погашение уйдёт{' '}
        <Currency className="font-medium text-ink" value={repaymentAmount} />, вы получите{' '}
        <Currency className="font-medium text-ink" value={userAmount} />. Это пример, а не прогноз.
      </p>
    </div>
  );
}
