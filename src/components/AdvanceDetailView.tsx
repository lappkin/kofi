import { Download, FileText } from 'lucide-react';
import type { Advance, AdvanceApplication } from '@/data/mockData';
import { DAILY_RATE_PERCENT } from '@/lib/financialCalculations';
import {
  deferralLabel,
  detailActionsForStatus,
  documentsForAdvance,
  documentsForApplication,
  periodLabel,
  principalRepaid,
  repaymentProgressRatio,
  type AdvanceDetailActions,
  type AdvanceDocItem,
} from '@/lib/advanceDetail';
import { formatDailyRate, formatPercent } from '@/lib/format';
import { Currency } from './Currency';
import { PageHeader } from './PageHeader';
import { StatusBadge } from './StatusBadge';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

type Props = {
  advance?: Advance | null;
  application?: AdvanceApplication | null;
  onBack: () => void;
  backLabel: string;
  onConfirmConditions?: () => void;
  onChangeConditions?: () => void;
  onSubmitConditionChange?: () => void;
  onContinueFlow?: () => void;
  onEarlyRepay?: () => void;
  onDownloadDocument?: (doc: AdvanceDocItem) => void;
};

export function AdvanceDetailView({
  advance,
  application,
  onBack,
  backLabel,
  onConfirmConditions,
  onChangeConditions,
  onSubmitConditionChange,
  onContinueFlow,
  onEarlyRepay,
  onDownloadDocument,
}: Props) {
  if (advance) {
    const actions = detailActionsForStatus(advance.status, advance.outstanding);
    const docs = documentsForAdvance(advance);
    const repaid = principalRepaid(advance);
    const ratio = repaymentProgressRatio(advance);
    const fullyRepaid = advance.outstanding <= 0;
    const shareToRepay = 100 - advance.userRevenueShare;

    return (
      <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
        <BackLink label={backLabel} onClick={onBack} />
        <div>
          <PageHeader title={`Договор № ${advance.agreement}`} />
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[14px] leading-5 text-muted">
            <span>Дата договора: {advance.date}</span>
            <StatusBadge status={advance.status} />
          </div>
        </div>

        <Card>
          <h2 className="text-[20px] font-semibold leading-7 text-ink">Условия аванса</h2>
          {advance.status === 'overdue' ? (
            <div className="mt-4 rounded-control bg-[#F53C141A] p-4">
              <p className="text-[16px] font-medium leading-6 text-ink">
                По авансу есть просроченная задолженность
              </p>
              <p className="mt-1 text-[14px] leading-5 text-ink">
                Свяжитесь с менеджером, чтобы уточнить сумму задолженности и условия погашения.
              </p>
            </div>
          ) : null}
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[14px] font-medium leading-5 text-muted">Остаток к погашению</p>
              <p className="mt-1 text-[32px] font-semibold leading-10 text-ink">
                <Currency value={advance.outstanding} />
              </p>
              {fullyRepaid ? (
                <p className="mt-1 text-[13px] leading-5 text-greentext">Аванс полностью погашен</p>
              ) : (
                <p className="mt-1 text-[13px] leading-5 text-muted">
                  Тело <Currency value={advance.outstanding} /> + проценты на дату погашения, уточните у
                  менеджера
                </p>
              )}
            </div>
            <div>
              <p className="text-[14px] font-medium leading-5 text-muted">Сумма аванса</p>
              <p className="mt-1 text-[32px] font-semibold leading-10 text-ink">
                <Currency value={advance.originalAmount} />
              </p>
            </div>
          </div>

          <ProgressBlock
            ratio={ratio}
            repaid={repaid}
            remaining={advance.outstanding}
            fullyRepaid={fullyRepaid}
          />

          <ConditionsGrid
            periodQuarters={advance.periodQuarters}
            dailyRatePercent={advance.dailyRatePercent}
            shareToRepay={shareToRepay}
            deferralQuarters={advance.deferralQuarters}
            firstPaymentDate={advance.firstPaymentDate}
            expectedRepaymentDate={advance.expectedRepaymentDate}
          />

          <ActionRow
            actions={actions}
            onConfirmConditions={onConfirmConditions}
            onChangeConditions={onChangeConditions}
            onSubmitConditionChange={onSubmitConditionChange}
            onContinueFlow={onContinueFlow}
            onEarlyRepay={onEarlyRepay}
          />
        </Card>

        <TransactionHistory transactions={advance.transactions} />
        <DocumentsCard docs={docs} onDownload={onDownloadDocument} />
      </div>
    );
  }

  if (application) {
    const actions = detailActionsForStatus(application.status);
    const docs = documentsForApplication(application);
    const shareToRepay =
      application.method === 'fast' ? 100 : application.balancedShare;
    const periodQuarters = Math.max(1, Math.round(application.months / 3));

    return (
      <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
        <BackLink label={backLabel} onClick={onBack} />
        <div>
          <PageHeader title="Заявка на аванс" />
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[14px] leading-5 text-muted">
            <span>Дата заявки: {application.createdAt}</span>
            <StatusBadge status={application.status} />
          </div>
        </div>

        <Card>
          <h2 className="text-[20px] font-semibold leading-7 text-ink">Условия аванса</h2>
          <div className="mt-5">
            <p className="text-[14px] font-medium leading-5 text-muted">Сумма аванса</p>
            <p className="mt-1 text-[32px] font-semibold leading-10 text-ink">
              <Currency value={application.amount} />
            </p>
          </div>

          <ConditionsGrid
            periodQuarters={periodQuarters}
            dailyRatePercent={DAILY_RATE_PERCENT}
            shareToRepay={shareToRepay}
            deferralQuarters={application.deferralQuarters}
            firstPaymentDate="После выдачи"
            expectedRepaymentDate="После выдачи"
          />

          <ActionRow
            actions={actions}
            onConfirmConditions={onConfirmConditions}
            onChangeConditions={onChangeConditions}
            onSubmitConditionChange={onSubmitConditionChange}
            onContinueFlow={onContinueFlow}
            onEarlyRepay={onEarlyRepay}
          />
        </Card>

        <TransactionHistory transactions={[]} />
        <DocumentsCard docs={docs} onDownload={onDownloadDocument} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
      <BackLink label={backLabel} onClick={onBack} />
      <PageHeader title="Аванс" subtitle="Аванс не найден в текущем сценарии" />
    </div>
  );
}

function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="-ml-2 flex h-8 w-fit items-center rounded-lg px-2 text-[14px] font-medium leading-5 text-brand transition-colors hover:bg-brandtint"
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function ProgressBlock({
  ratio,
  repaid,
  remaining,
  fullyRepaid,
}: {
  ratio: number;
  repaid: number;
  remaining: number;
  fullyRepaid: boolean;
}) {
  const pct = Math.round(ratio * 100);
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3 text-[14px] leading-5">
        <span className="font-medium text-ink">Погашение основного долга</span>
        <span className={`font-medium tabular-nums ${fullyRepaid ? 'text-greentext' : 'text-muted'}`}>
          {pct}%
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-[3px] bg-track">
        <div className="h-full rounded-[3px] bg-green" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex justify-between gap-3 text-[13px] leading-5 text-muted">
        <span>
          Погашено: <Currency value={repaid} />
        </span>
        <span>
          Осталось: <Currency value={remaining} />
        </span>
      </div>
    </div>
  );
}

function ConditionsGrid({
  periodQuarters,
  dailyRatePercent,
  shareToRepay,
  deferralQuarters,
  firstPaymentDate,
  expectedRepaymentDate,
}: {
  periodQuarters: number;
  dailyRatePercent: number;
  shareToRepay: number;
  deferralQuarters: number;
  firstPaymentDate: string;
  expectedRepaymentDate: string;
}) {
  return (
    <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-3">
      <Metric label="Расчётный период" value={periodLabel(periodQuarters)} />
      <Metric label="Ставка" value={`${formatDailyRate(dailyRatePercent)} в день`} />
      <Metric label="Доля доходов в погашение" value={formatPercent(shareToRepay)} />
      <Metric label="Отсрочка первого платежа" value={deferralLabel(deferralQuarters)} />
      <Metric label="Ожидаемая дата первого платежа" value={firstPaymentDate} />
      <Metric label="Ожидаемая дата погашения" value={expectedRepaymentDate} />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[13px] leading-5 text-muted">{label}</p>
      <p className="mt-0.5 text-[14px] font-medium leading-5 text-ink">{value}</p>
    </div>
  );
}

function ActionRow({
  actions,
  onConfirmConditions,
  onChangeConditions,
  onSubmitConditionChange,
  onContinueFlow,
  onEarlyRepay,
}: {
  actions: AdvanceDetailActions;
  onConfirmConditions?: () => void;
  onChangeConditions?: () => void;
  onSubmitConditionChange?: () => void;
  onContinueFlow?: () => void;
  onEarlyRepay?: () => void;
}) {
  const hasAny =
    actions.canConfirmConditions ||
    actions.canChangeConditions ||
    actions.canSubmitConditionChange ||
    actions.canContinueDocuments ||
    actions.canContinueBank ||
    actions.canEarlyRepay;
  if (!hasAny) return null;

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {actions.canConfirmConditions && (
        <Button className="h-10" onClick={onConfirmConditions}>
          Подтвердить условия
        </Button>
      )}
      {actions.canChangeConditions && (
        <Button variant="secondary" className="h-10" onClick={onChangeConditions}>
          Изменить условия
        </Button>
      )}
      {actions.canSubmitConditionChange && (
        <Button variant="secondary" className="h-10" onClick={onSubmitConditionChange}>
          Отправить заявку на изменение
        </Button>
      )}
      {(actions.canContinueDocuments || actions.canContinueBank) && (
        <Button className="h-10" onClick={onContinueFlow}>
          Продолжить оформление
        </Button>
      )}
      {actions.canEarlyRepay && (
        <Button className="h-10" onClick={onEarlyRepay}>
          Погасить досрочно
        </Button>
      )}
    </div>
  );
}

function TransactionHistory({
  transactions,
}: {
  transactions: Advance['transactions'];
}) {
  return (
    <Card padding="px-6 pb-3 pt-5">
      <h2 className="mb-3 text-[20px] font-semibold leading-7 text-ink">История операций</h2>
      {transactions.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center py-8 text-center">
          <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-bg text-muted">
            <FileText className="size-5" strokeWidth={1.5} aria-hidden />
          </div>
          <p className="text-[16px] font-semibold leading-6 text-ink">Операций пока нет</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] table-auto border-collapse">
            <thead>
              <tr className="text-[14px] font-medium leading-[17px] text-muted">
                <th className="pb-3 pr-4 text-left font-medium">Дата</th>
                <th className="pb-3 pr-4 text-left font-medium">Операция</th>
                <th className="pb-3 pr-4 text-right font-medium">Сумма</th>
                <th className="pb-3 pr-4 text-right font-medium">Основной долг</th>
                <th className="pb-3 text-right font-medium">Проценты</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-t border-border text-[14px]">
                  <td className="py-4 pr-4 align-middle tabular-nums text-ink">{tx.date}</td>
                  <td className="py-4 pr-4 align-middle text-ink">
                    {tx.type === 'issue' ? 'Выдача аванса' : 'Погашение'}
                  </td>
                  <td className="py-4 pr-4 text-right font-medium tabular-nums text-ink">
                    <Currency value={tx.amount} />
                  </td>
                  <td className="py-4 pr-4 text-right tabular-nums text-ink">
                    <Currency value={tx.principal} />
                  </td>
                  <td className="py-4 text-right tabular-nums text-ink">
                    {tx.interest == null ? '—' : <Currency value={tx.interest} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function DocumentsCard({
  docs,
  onDownload,
}: {
  docs: AdvanceDocItem[];
  onDownload?: (doc: AdvanceDocItem) => void;
}) {
  return (
    <Card>
      <h2 className="text-[20px] font-semibold leading-7 text-ink">Документы</h2>
      <ul className="mt-4 divide-y divide-border">
        {docs.map((doc) => (
          <li key={doc.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-bg text-muted">
                <FileText className="size-5" strokeWidth={1.5} aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium leading-5 text-ink">{doc.name}</p>
                <p className="text-[13px] leading-5 text-muted">{doc.meta}</p>
              </div>
            </div>
            <button
              type="button"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-brand transition-colors hover:bg-brandtint"
              aria-label={`Скачать ${doc.name}`}
              onClick={() => onDownload?.(doc)}
            >
              <Download className="size-4" strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
