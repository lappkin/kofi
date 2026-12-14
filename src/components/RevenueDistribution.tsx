export function RevenueDistribution({
  repaymentShare,
  userShare,
}: {
  repaymentShare: number;
  userShare: number;
  repaymentAmount?: number;
  userAmount?: number;
}) {
  const repay = Number.isFinite(repaymentShare) ? Math.min(100, Math.max(0, repaymentShare)) : 0;
  const keep = Number.isFinite(userShare) ? Math.min(100, Math.max(0, userShare)) : Math.max(0, 100 - repay);
  const isFullRepay = repay >= 100;
  const repayColor = isFullRepay ? 'text-green' : 'text-brand';
  const keepColor = keep > 0 ? 'text-green' : 'text-muted';

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-[14px] font-medium leading-5 text-ink">Будущие стриминговые доходы</p>
      <div className="flex h-1.5 w-full overflow-hidden rounded-[3px] bg-track">
        {isFullRepay ? (
          <div className="h-full w-full rounded-[3px] bg-green" />
        ) : (
          <>
            <div className="h-full bg-brand" style={{ width: `${repay}%` }} />
            <div className="h-full bg-green" style={{ width: `${100 - repay}%` }} />
          </>
        )}
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className={`flex items-center gap-1 text-[20px] font-medium leading-[29px] ${repayColor}`}>
            <span>{formatShare(repay)}</span>
            <span>%</span>
          </p>
          <p className="text-[14px] leading-[19px] text-muted">На погашение</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className={`flex items-center gap-1 text-[20px] font-medium leading-[29px] ${keepColor}`}>
            <span>{formatShare(keep)}</span>
            <span>%</span>
          </p>
          <p className="text-[14px] leading-[19px] text-muted">На ваш р/счет</p>
        </div>
      </div>
    </div>
  );
}

function formatShare(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
