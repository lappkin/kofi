import { ArrowRight, FileText } from 'lucide-react';
import type { Advance } from '@/data/mockData';
import { formatDailyRate, formatPercent } from '@/lib/format';
import { Currency } from './Currency';
import { StatusBadge } from './StatusBadge';
import { Button } from './ui/Button';
import { Tooltip } from './ui/Tooltip';
import { usePrototype } from '@/state/PrototypeContext';

export function AdvancesTable({
  advances,
  emptyLabel = 'Нет действующих авансов',
  heading = 'Мои авансы',
  canRequestAdvance = false,
  onRequestAdvance,
}: {
  advances: Advance[];
  emptyLabel?: string;
  heading?: string;
  canRequestAdvance?: boolean;
  onRequestAdvance?: () => void;
}) {
  const { showOutOfScopeToast } = usePrototype();
  const showRichEmpty = advances.length === 0 && Boolean(onRequestAdvance);

  return (
    <div className="w-full min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[20px] font-semibold leading-7 text-ink">{heading}</h2>
      </div>
      {advances.length === 0 ? (
        showRichEmpty ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center px-6 py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-bg text-muted">
              <FileText className="size-5" strokeWidth={1.5} aria-hidden />
            </div>
            <p className="text-[16px] font-semibold leading-6 text-ink">
              У вас пока нет действующих авансов
            </p>
            <p className="mt-1.5 max-w-[360px] text-[14px] leading-5 text-muted">
              Оформите первый аванс, и он появится в этом разделе.
            </p>
            {canRequestAdvance && (
              <Button variant="secondary" className="mt-4 h-10" onClick={onRequestAdvance}>
                Получить новый аванс <ArrowRight className="size-4" strokeWidth={1.75} />
              </Button>
            )}
          </div>
        ) : (
          <p className="py-8 text-[14px] text-muted">{emptyLabel}</p>
        )
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[720px] table-auto border-collapse">
            <thead>
              <tr className="text-[14px] font-medium leading-[17px] text-muted">
                <th className="pb-3 pr-4 text-left font-medium">Соглашение и дата</th>
                <th className="pb-3 pr-4 text-left font-medium">Статус</th>
                <th className="pb-3 pr-4 text-right font-medium">Сумма аванса</th>
                <th className="pb-3 pr-4 text-right font-medium">К погашению</th>
                <th className="pb-3 pr-4 text-right font-medium">Ставка в день</th>
                <th className="pb-3 pr-4 text-right font-medium">
                  <Tooltip label="Часть будущих стриминговых доходов, которую вы продолжите получать во время погашения аванса">
                    <span className="border-b border-dotted border-muted">Ваша доля доходов</span>
                  </Tooltip>
                </th>
                <th className="pb-3 text-right font-medium">
                  <span className="sr-only">Подробнее</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {advances.map((row) => (
                <tr key={row.id} className="border-t border-border text-[14px]">
                  <td className="py-4 pr-4 align-middle">
                    <div className="font-semibold leading-5 text-ink">{row.agreement}</div>
                    <div className="font-normal leading-[17px] text-muted">{row.date}</div>
                  </td>
                  <td className="py-4 pr-4 align-middle">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-4 pr-4 text-right font-medium tabular-nums leading-5 text-ink">
                    <Currency value={row.originalAmount} />
                  </td>
                  <td className="py-4 pr-4 text-right font-medium tabular-nums leading-5 text-ink">
                    <Currency value={row.outstanding} />
                  </td>
                  <td className="py-4 pr-4 text-right tabular-nums leading-5 text-ink">
                    {formatDailyRate(row.dailyRatePercent)}
                  </td>
                  <td className="py-4 pr-4 text-right font-medium tabular-nums leading-5 text-ink">
                    {formatPercent(row.userRevenueShare)}
                  </td>
                  <td className="py-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      className="font-medium leading-5 text-brand"
                      onClick={showOutOfScopeToast}
                    >
                      Подробнее →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
