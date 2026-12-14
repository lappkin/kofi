import { ChevronRight, FileText } from 'lucide-react';
import type { Advance } from '@/data/mockData';
import { formatDailyRate, formatPercent } from '@/lib/format';
import { rowFromAdvance, type AdvanceTableRow } from '@/lib/status';
import { Currency } from './Currency';
import { StatusBadge } from './StatusBadge';
import { Button } from './ui/Button';
import { usePrototype } from '@/state/PrototypeContext';

export function AdvancesTable({
  advances,
  rows,
  emptyLabel = 'Нет действующих авансов',
  emptyTitle,
  emptyDescription,
  heading = 'Мои авансы',
  canRequestAdvance = false,
  onRequestAdvance,
  variant = 'default',
}: {
  advances?: Advance[];
  rows?: AdvanceTableRow[];
  emptyLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  heading?: string;
  canRequestAdvance?: boolean;
  onRequestAdvance?: () => void;
  /** Archive / Populated `35:19264` — колонка «Дата погашения», бейдж «Отказ». */
  variant?: 'default' | 'archive';
}) {
  const { openAdvance } = usePrototype();
  const items = rows ?? (advances ?? []).map(rowFromAdvance);
  const showRichEmpty =
    items.length === 0 && (Boolean(onRequestAdvance) || Boolean(emptyTitle));
  const isArchive = variant === 'archive';

  return (
    <div className="w-full min-w-0">
      {heading ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[20px] font-medium leading-7 text-black">{heading}</h2>
        </div>
      ) : null}
      {items.length === 0 ? (
        showRichEmpty ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center px-6 py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-[#F2F3F5] text-[#9D9D9C]">
              <FileText className="size-5" strokeWidth={1.5} aria-hidden />
            </div>
            <p className="text-[16px] font-medium leading-6 text-black">
              {emptyTitle ?? 'У вас пока нет действующих авансов'}
            </p>
            {emptyDescription ? (
              <p className="mt-1.5 max-w-[360px] text-[14px] leading-5 text-[#666A73]">
                {emptyDescription}
              </p>
            ) : onRequestAdvance ? (
              <p className="mt-1.5 max-w-[360px] text-[14px] leading-5 text-[#666A73]">
                Оформите первый аванс, и он появится в этом разделе.
              </p>
            ) : null}
            {canRequestAdvance && onRequestAdvance ? (
              <Button
                className="mt-4 h-10 rounded-[16px] bg-[#2C1249] hover:bg-[#24103c]"
                onClick={onRequestAdvance}
              >
                Получить новый аванс
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="py-8 text-[14px] text-[#666A73]">{emptyLabel}</p>
        )
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1042px] table-fixed border-collapse">
            <colgroup>
              {isArchive ? (
                <>
                  <col className="w-[242px]" />
                  <col className="w-[120px]" />
                  <col className="w-[132px]" />
                  <col className="w-[124px]" />
                  <col className="w-[176px]" />
                  <col className="w-[200px]" />
                  <col className="w-[48px]" />
                </>
              ) : (
                <>
                  <col className="w-[16%]" />
                  <col className="w-[14%]" />
                  <col className="w-[16%]" />
                  <col className="w-[14%]" />
                  <col className="w-[16%]" />
                  <col className="w-[18%]" />
                  <col className="w-[6%]" />
                </>
              )}
            </colgroup>
            <thead>
              <tr className="text-[12px] font-medium leading-5 text-[#9D9D9C]">
                <th className="px-3 py-2 text-left font-medium">№ Договора</th>
                <th className="px-3 py-2 text-left font-medium">Дата договора</th>
                <th className="px-3 py-2 text-left font-medium">
                  {isArchive ? 'Сумма' : 'Сумма аванса'}
                </th>
                <th className="px-3 py-2 text-left font-medium">Ставка</th>
                {isArchive ? (
                  <th className="px-3 py-2 text-left font-medium">Дата погашения</th>
                ) : (
                  <th className="px-3 py-2 text-left font-medium">
                    Доля доходов
                    <br />в погашение
                  </th>
                )}
                <th className="px-3 py-2 text-left font-medium">Статус</th>
                <th className="px-3 py-2 text-right font-medium">
                  <span className="sr-only">Открыть</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr
                  key={row.id}
                  className="h-[59px] cursor-pointer border-t border-[#E8E8E8] text-[14px] hover:bg-[#F2F3F5]/60"
                  onClick={() => openAdvance(row.id)}
                >
                  <td
                    className={`px-3 align-middle leading-5 text-black ${
                      row.kind === 'application' && row.agreement === '—'
                        ? 'font-normal'
                        : 'font-bold'
                    }`}
                  >
                    {row.agreement === '—'
                      ? row.agreement
                      : `№ ${row.agreement}`}
                  </td>
                  <td className="px-3 align-middle leading-5 text-black">{row.date}</td>
                  <td className="px-3 align-middle tabular-nums leading-5 text-black">
                    <Currency value={row.originalAmount} />
                  </td>
                  <td className="px-3 align-middle tabular-nums leading-5 text-black">
                    {`${formatDailyRate(row.dailyRatePercent)} в день`}
                  </td>
                  {isArchive ? (
                    <td className="px-3 align-middle leading-5 text-black">
                      {row.repaymentDate ?? '—'}
                    </td>
                  ) : (
                    <td className="px-3 align-middle tabular-nums leading-5 text-black">
                      {formatPercent(row.userRevenueShare)}
                    </td>
                  )}
                  <td className="overflow-visible px-3 align-middle">
                    <StatusBadge
                      status={row.status}
                      label={
                        isArchive && row.status === 'rejected' ? 'Отказ' : undefined
                      }
                    />
                  </td>
                  <td className="px-3 text-right align-middle">
                    <ChevronRight
                      className="ml-auto size-[18px] text-[#9D9D9C]"
                      strokeWidth={1.75}
                      aria-hidden
                    />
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
