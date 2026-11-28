import { PageHeader } from '@/components/PageHeader';
import { AdvanceCalculator } from '@/components/AdvanceCalculator';
import { AdvanceSummary } from '@/components/AdvanceSummary';
import { usePrototype } from '@/state/PrototypeContext';

export function NewAdvancePage() {
  const { setPage, summary, scenario, showOutOfScopeToast, retryCalculation } = usePrototype();

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-5">
      <button
        type="button"
        className="-ml-2 flex h-8 w-fit items-center rounded-lg px-2 text-[14px] font-medium leading-5 text-brand transition-colors hover:bg-brandtint"
        onClick={() => setPage('dashboard')}
      >
        ← Вернуться в кабинет
      </button>
      <PageHeader
        title="Получить новый аванс"
        subtitle="Выберите сумму и условия погашения, которые вам подходят"
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_456px]">
        <AdvanceCalculator />
        <AdvanceSummary
          summary={summary}
          loading={scenario === 'calculator-loading'}
          failed={scenario === 'calculation-failure'}
          onContinue={showOutOfScopeToast}
          onRetry={retryCalculation}
        />
      </div>
    </div>
  );
}
