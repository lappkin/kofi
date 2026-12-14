export type AdvanceFlowStep = 1 | 2 | 3;

const STEPS: { step: AdvanceFlowStep; label: string }[] = [
  { step: 1, label: 'Условия аванса' },
  { step: 2, label: 'Загрузка паспорта' },
  { step: 3, label: 'Реквизиты счёта' },
];

/** Степпер первой заявки — макет §05 (ActiveStep=2: зелёный completed, brand current). */
export function AdvanceStepper({ activeStep }: { activeStep: AdvanceFlowStep }) {
  return (
    <nav
      aria-label="Этапы оформления аванса"
      className="w-full rounded-card bg-surface p-6"
    >
      <ol className="flex items-center gap-4">
        {STEPS.map((item, index) => {
          const done = item.step < activeStep;
          const active = item.step === activeStep;
          const isLast = index === STEPS.length - 1;
          return (
            <li key={item.step} className={`flex min-w-0 items-center ${isLast ? '' : 'flex-1'}`}>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-[14px] font-medium leading-5 ${
                    done
                      ? 'bg-green text-white'
                      : active
                        ? 'bg-primary text-white'
                        : 'bg-line/80 text-ink'
                  }`}
                  aria-current={active ? 'step' : undefined}
                >
                  {done ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <path
                        d="M3.5 8.5 6.5 11.5 12.5 4.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    item.step
                  )}
                </span>
                <span
                  className={`whitespace-nowrap text-[16px] leading-5 ${
                    active
                      ? 'font-semibold text-ink'
                      : done
                        ? 'font-normal text-ink'
                        : 'font-normal text-muted'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {!isLast && (
                <div
                  className={`mx-4 h-0.5 min-w-[24px] flex-1 rounded-sm ${
                    done ? 'bg-green' : 'bg-track'
                  }`}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
