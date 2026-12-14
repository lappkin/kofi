import type { Advance, ClientProfile } from '@/data/mockData';
import type { EarlyRepaymentViewState } from '@/state/PrototypeContext';
import { Currency } from './Currency';
import { PageHeader } from './PageHeader';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

/** Реквизиты для демо-погашения — как на экране Early Repayment в макете. */
const REPAY_REQUISITES = [
  { label: 'Получатель', value: 'ООО «Ко-Фи»' },
  { label: 'ИНН / КПП', value: '7707083893 / 770701001' },
  { label: 'Банк', value: 'ПАО Сбербанк' },
  { label: 'БИК', value: '044525225' },
  { label: 'Расчётный счёт', value: '40702810900000012345' },
  { label: 'Корр. счёт', value: '30101810400000000225' },
  { label: 'Назначение платежа', value: 'Досрочное погашение по договору' },
] as const;

export function EarlyRepaymentView({
  advance,
  client,
  viewState,
  onViewStateChange,
  onBack,
}: {
  advance: Advance;
  client: ClientProfile;
  viewState: EarlyRepaymentViewState;
  onViewStateChange: (state: EarlyRepaymentViewState) => void;
  onBack: () => void;
}) {
  if (viewState === 'loading') {
    return (
      <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
        <BackLink onClick={onBack} />
        <Card className="flex min-h-[280px] flex-col items-center justify-center text-center">
          <p className="text-[16px] font-medium leading-6 text-ink">Загружаем реквизиты…</p>
          <p className="mt-2 text-[14px] leading-5 text-muted">Это займёт несколько секунд</p>
        </Card>
      </div>
    );
  }

  if (viewState === 'error') {
    return (
      <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
        <BackLink onClick={onBack} />
        <Card className="flex min-h-[280px] flex-col items-center justify-center text-center">
          <h2 className="text-[20px] font-semibold leading-7 text-ink">
            Не удалось загрузить реквизиты
          </h2>
          <p className="mt-2 max-w-[360px] text-[14px] leading-5 text-muted">
            Произошла техническая ошибка. Попробуйте ещё раз или свяжитесь с менеджером.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button className="h-10" onClick={() => onViewStateChange('default')}>
              Повторить
            </Button>
            <Button variant="secondary" className="h-10" onClick={onBack}>
              Вернуться к авансу
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
      <BackLink onClick={onBack} />
      <PageHeader
        title="Досрочное погашение"
        subtitle={`Договор № ${advance.agreement}`}
      />

      <Card>
        <p className="text-[14px] font-medium leading-5 text-muted">Остаток основного долга</p>
        <p className="mt-1 text-[32px] font-semibold leading-10 text-ink">
          <Currency value={advance.outstanding} />
        </p>
        <p className="mt-1 text-[13px] leading-5 text-muted">
          Без учёта процентов на дату погашения
        </p>

        <div className="mt-6 grid gap-6 border-t border-border pt-6 lg:grid-cols-2">
          <div>
            <p className="text-[14px] font-semibold leading-5 text-ink">Частичное погашение</p>
            <p className="mt-1 text-[14px] leading-5 text-muted">
              Переведите по указанным ниже реквизитам
            </p>
          </div>
          <div>
            <p className="text-[14px] font-semibold leading-5 text-ink">Полное погашение</p>
            <p className="mt-1 text-[14px] leading-5 text-muted">
              Свяжитесь с менеджером, чтобы уточнить полную сумму погашения с учётом начисленных
              процентов
            </p>
            <div className="mt-3 rounded-[10px] bg-bg px-3.5 py-3 text-[13px] leading-5">
              <p className="font-medium text-muted">Ваш менеджер</p>
              <p className="mt-1 font-semibold text-ink">{client.managerName}</p>
              <p className="text-ink">{client.managerPhone}</p>
              <p className="text-muted">{client.managerHours}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold leading-7 text-ink">Реквизиты для погашения</h2>
          <Button
            variant="secondary"
            className="h-10"
            onClick={() => {
              const text = REPAY_REQUISITES.map((r) => `${r.label}: ${r.value}`).join('\n');
              void navigator.clipboard?.writeText(text).catch(() => undefined);
              onViewStateChange('copied');
            }}
          >
            {viewState === 'copied' ? 'Скопировано' : 'Скопировать реквизиты'}
          </Button>
        </div>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {REPAY_REQUISITES.map((row) => (
            <div key={row.label}>
              <dt className="text-[13px] leading-5 text-muted">{row.label}</dt>
              <dd className="mt-0.5 text-[14px] font-medium leading-5 text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[13px] leading-5 text-muted">
          В назначении укажите номер договора {advance.agreement}.
        </p>
      </Card>
    </div>
  );
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="-ml-2 flex h-8 w-fit items-center rounded-lg px-2 text-[14px] font-medium leading-5 text-brand transition-colors hover:bg-brandtint"
      onClick={onClick}
    >
      ← Вернуться к авансу
    </button>
  );
}
