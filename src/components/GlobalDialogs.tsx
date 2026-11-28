import type { ReactNode } from 'react';
import { Button } from './ui/Button';
import { Currency } from './Currency';
import { Modal } from './ui/Modal';
import { formatDailyRate } from '@/lib/format';
import { usePrototype } from '@/state/PrototypeContext';

export function GlobalDialogs() {
  const { dialog, closeDialog, summary } = usePrototype();

  if (dialog.type === 'review') {
    return (
      <Modal title="Проверка условий" onClose={closeDialog}>
        <p className="text-[14px] leading-5 text-muted">
          Вы ещё не подали обязательную финансовую заявку. Ниже — выбранные параметры прототипа. Выдача
          аванса не выполняется.
        </p>
        <dl className="mt-4 space-y-2 text-[14px]">
          <Row
            label="Сумма аванса"
            value={
              summary.amount == null || !Number.isFinite(summary.amount) ? (
                '—'
              ) : (
                <Currency value={summary.amount} />
              )
            }
          />
          <Row label="Расчётный период" value={`${summary.months} мес.`} />
          <Row label="Ставка в день" value={formatDailyRate(summary.dailyRatePercent)} />
          <Row
            label="Способ"
            value={summary.method === 'fast' ? 'Быстрое погашение' : 'Сбалансированное погашение'}
          />
          <Row label="На погашение" value={`${summary.repaymentShare}%`} />
          <Row label="Ваша доля доходов" value={`${summary.userShare}%`} />
        </dl>
        <div className="mt-6 flex justify-end">
          <Button className="h-10" onClick={closeDialog}>
            Понятно
          </Button>
        </div>
      </Modal>
    );
  }

  return null;
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
