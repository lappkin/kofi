import { PageHeader } from '@/components/PageHeader';
import { AdvanceCalculator } from '@/components/AdvanceCalculator';
import { AdvanceSummary } from '@/components/AdvanceSummary';
import { AdvanceStepper } from '@/components/AdvanceStepper';
import { AdvanceDocumentsStep } from '@/components/AdvanceDocumentsStep';
import { AdvanceBankStep } from '@/components/AdvanceBankStep';
import { AdvanceConfirmationStep } from '@/components/AdvanceConfirmationStep';
import { AdvanceSubmissionErrorStep } from '@/components/AdvanceSubmissionErrorStep';
import { usePrototype } from '@/state/PrototypeContext';
import type { AdvanceFlowStep } from '@/components/AdvanceStepper';

function BackToCabinet({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="inline-flex h-10 w-fit items-center gap-0.5 rounded-[12px] px-4 py-1 text-[14px] font-medium leading-5 text-[#9D9D9C]"
      onClick={onClick}
    >
      <span aria-hidden className="inline-flex size-5 items-center justify-center text-[16px]">
        ←
      </span>
      <span className="px-1">Вернуться в кабинет</span>
    </button>
  );
}

export function NewAdvancePage() {
  const {
    account,
    advanceStep,
    isSubsequentAdvance,
    leaveAdvanceFlow,
    summary,
    calculationStatus,
    continueFromConditions,
    retryCalculation,
  } = usePrototype();

  if (advanceStep === 'confirmation') {
    return (
      <div className="mx-auto flex w-full max-w-[1090px] flex-col gap-4">
        <BackToCabinet onClick={leaveAdvanceFlow} />
        <AdvanceConfirmationStep />
      </div>
    );
  }

  if (advanceStep === 'submission-error') {
    return (
      <div className="mx-auto flex w-full max-w-[1090px] flex-col gap-4">
        <BackToCabinet onClick={leaveAdvanceFlow} />
        <AdvanceSubmissionErrorStep />
      </div>
    );
  }

  // First Advance frames (§03) always show the 3-step stepper when there are no issued advances,
  // even if demo KYC/bank already exist on the «Новый клиент» snapshot.
  const showStepper =
    account.advances.length === 0 || !isSubsequentAdvance || advanceStep === 2;
  const header =
    advanceStep === 3
      ? {
          title: 'Реквизиты счёта',
          subtitle: 'Проверьте счёт, на который перечислим аванс',
        }
      : advanceStep === 2
        ? {
            title: 'Загрузка паспорта',
            subtitle: 'Загрузите развороты, чтобы продолжить заявку',
          }
        : {
            title: 'Подтвердите условия аванса',
            subtitle: 'Вы можете изменить условия аванса в пределах доступного лимита',
          };

  return (
    <div className="mx-auto flex w-full max-w-[1090px] flex-col gap-4">
      <BackToCabinet onClick={leaveAdvanceFlow} />
      <PageHeader title={header.title} subtitle={header.subtitle} />
      {showStepper && <AdvanceStepper activeStep={advanceStep as AdvanceFlowStep} />}

      {advanceStep === 1 && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_392px]">
          <AdvanceCalculator />
          <AdvanceSummary
            summary={summary}
            loading={calculationStatus === 'loading'}
            failed={calculationStatus === 'error'}
            continueLabel="Продолжить"
            onContinue={continueFromConditions}
            onRetry={retryCalculation}
          />
        </div>
      )}

      {advanceStep === 2 && <AdvanceDocumentsStep />}
      {advanceStep === 3 && <AdvanceBankStep />}
    </div>
  );
}
