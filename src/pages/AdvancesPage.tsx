import { useState } from 'react';
import { AdvanceDetailView } from '@/components/AdvanceDetailView';
import { AdvancesTable } from '@/components/AdvancesTable';
import { EarlyRepaymentView } from '@/components/EarlyRepaymentView';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { type AdvanceDocItem } from '@/lib/advanceDetail';
import { formatNumber } from '@/lib/format';
import {
  canPerformAction,
  dashboardTableRows,
  findDashboardItem,
} from '@/lib/status';
import { usePrototype } from '@/state/PrototypeContext';

export function AdvancesPage() {
  const {
    account,
    selectedAdvanceId,
    closeAdvance,
    setPage,
    startOrResumeAdvance,
    continueFromConditions,
    setAmountInput,
    setMonths,
    setMethod,
    setBalancedShare,
    setDeferralQuarters,
    earlyRepaymentId,
    earlyRepaymentView,
    openEarlyRepayment,
    closeEarlyRepayment,
    setEarlyRepaymentView,
  } = usePrototype();
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [confirmChangeOpen, setConfirmChangeOpen] = useState(false);

  const selected = selectedAdvanceId ? findDashboardItem(account, selectedAdvanceId) : null;
  const listRows = dashboardTableRows(account).filter((row) => row.status !== 'archived');

  const loadApplicationIntoCalculator = () => {
    if (selected?.kind !== 'application') return;
    const app = selected.item;
    setAmountInput(formatNumber(app.amount));
    setMonths(app.months);
    setMethod(app.method);
    setBalancedShare(app.balancedShare);
    setDeferralQuarters(app.deferralQuarters);
  };

  if (selectedAdvanceId && earlyRepaymentId && selected?.kind === 'advance') {
    const advance = selected.item;
    return (
      <EarlyRepaymentView
        advance={advance}
        client={account.client}
        viewState={earlyRepaymentView}
        onViewStateChange={setEarlyRepaymentView}
        onBack={closeEarlyRepayment}
      />
    );
  }

  if (selectedAdvanceId) {
    const detailExtras = (
      <>
        {confirmChangeOpen && (
          <Modal
            title="Отправить заявку на изменение условий"
            onClose={() => setConfirmChangeOpen(false)}
          >
            <p className="text-[14px] leading-5 text-muted">
              Заявка будет отправлена с текущими параметрами. Выдача аванса не выполняется — это
              демонстрационный шаг прототипа.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button
                variant="secondary"
                className="h-10"
                onClick={() => setConfirmChangeOpen(false)}
              >
                Отмена
              </Button>
              <Button
                className="h-10"
                onClick={() => {
                  setConfirmChangeOpen(false);
                  loadApplicationIntoCalculator();
                  continueFromConditions();
                }}
              >
                Отправить
              </Button>
            </div>
          </Modal>
        )}

        {downloadNotice && (
          <Modal title="Документ (демо)" onClose={() => setDownloadNotice(null)}>
            <p className="text-[14px] leading-5 text-muted">
              Демонстрационное скачивание: «{downloadNotice}». Файл не сохраняется на устройство.
            </p>
            <div className="mt-6 flex justify-end">
              <Button className="h-10" onClick={() => setDownloadNotice(null)}>
                Понятно
              </Button>
            </div>
          </Modal>
        )}

        <div className="mx-auto mt-2 w-full max-w-[1312px] pb-6">
          <button
            type="button"
            className="text-[14px] font-medium text-brand hover:underline"
            onClick={() => {
              closeEarlyRepayment();
              setPage('dashboard');
            }}
          >
            Вернуться в личный кабинет →
          </button>
        </div>
      </>
    );

    const onDownload = (doc: AdvanceDocItem) => setDownloadNotice(doc.name);

    if (selected?.kind === 'application') {
      return (
        <>
          <AdvanceDetailView
            application={selected.item}
            onBack={() => setPage('dashboard')}
            backLabel="← Вернуться в личный кабинет"
            onConfirmConditions={() => {
              loadApplicationIntoCalculator();
              startOrResumeAdvance();
            }}
            onChangeConditions={() => {
              loadApplicationIntoCalculator();
              startOrResumeAdvance();
            }}
            onSubmitConditionChange={() => setConfirmChangeOpen(true)}
            onContinueFlow={startOrResumeAdvance}
            onDownloadDocument={onDownload}
          />
          {detailExtras}
        </>
      );
    }

    const advance = selected?.kind === 'advance' ? selected.item : null;
    const fromArchive = advance?.status === 'archived';

    return (
      <>
        <AdvanceDetailView
          advance={advance}
          onBack={fromArchive ? () => setPage('archive') : () => closeAdvance()}
          backLabel={fromArchive ? '← Вернуться в архив' : '← Вернуться к списку авансов'}
          onEarlyRepay={
            advance && canPerformAction(advance.status, 'repay')
              ? () => openEarlyRepayment(advance.id)
              : undefined
          }
          onDownloadDocument={onDownload}
        />
        {detailExtras}
      </>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-7">
      <PageHeader title="Мои авансы" subtitle="Все действующие соглашения в одном списке." />
      <Card padding="px-6 pb-3 pt-5">
        <AdvancesTable
          rows={listRows}
          canRequestAdvance={account.availableLimit > 0}
          onRequestAdvance={startOrResumeAdvance}
        />
      </Card>
    </div>
  );
}
