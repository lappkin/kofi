import { useRef, useState } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { AdvancesTable } from '@/components/AdvancesTable';
import { Currency } from '@/components/Currency';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MIN_ADVANCE_AMOUNT, usedLimitRatio } from '@/lib/financialCalculations';
import { usePrototype } from '@/state/PrototypeContext';

export function DashboardPage() {
  const { account, setPage, showOutOfScopeToast } = usePrototype();
  const usedRatio = usedLimitRatio(account.usedLimit, account.totalLimit);
  const canRequestAdvance = account.availableLimit >= MIN_ADVANCE_AMOUNT;
  const repaymentRef = useRef<HTMLDivElement>(null);
  const [repaymentHighlighted, setRepaymentHighlighted] = useState(false);

  function goToRepayment() {
    repaymentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('repay-early')?.focus();
    setRepaymentHighlighted(true);
    window.setTimeout(() => setRepaymentHighlighted(false), 1600);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-7">
      <PageHeader
        title="Личный кабинет"
        subtitle="Управляйте авансами под будущие стриминговые доходы"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="text-[14px] font-medium leading-5 text-muted">Доступный лимит</p>
          <p className="text-[44px] font-semibold leading-[54px] text-ink">
            <Currency value={account.availableLimit} />
          </p>
          <div className="mt-4">
            <div className="h-1.5 overflow-hidden rounded-[3px] bg-track">
              <div className="h-full rounded-[3px] bg-green" style={{ width: `${usedRatio * 100}%` }} />
            </div>
            <div className="mt-2.5 flex justify-between gap-3 text-[14px] leading-[19px] text-muted">
              <span>
                Использовано: <Currency value={account.usedLimit} />
              </span>
              <span>
                Общий лимит: <Currency value={account.totalLimit} />
              </span>
            </div>
          </div>
          {canRequestAdvance ? (
            <Button className="mt-4 w-[248px]" onClick={() => setPage('new-advance')}>
              Получить новый аванс <ArrowRight className="size-[18px]" strokeWidth={1.75} />
            </Button>
          ) : (
            <div className="mt-4 rounded-[10px] bg-bg px-3.5 py-3">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 size-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
                <p className="text-[13px] leading-5 text-muted">
                  Погасите часть задолженности, чтобы снова получать авансы
                </p>
              </div>
              <Button variant="secondary" className="mt-3 h-10" onClick={goToRepayment}>
                Погасить задолженность
              </Button>
            </div>
          )}
        </Card>

        <div ref={repaymentRef}>
        <Card className={repaymentHighlighted ? 'ring-2 ring-brand' : ''}>
          <p className="text-[14px] font-medium leading-5 text-muted">К погашению</p>
          <p className="text-[44px] font-semibold leading-[54px] text-ink">
            <Currency value={account.outstanding} />
          </p>
          <div className="mt-4 space-y-2 text-[14px] leading-5">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Основной долг</span>
              <span className="font-medium">
                <Currency value={account.principal} />
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Начисленная комиссия</span>
              <span className="font-medium">
                <Currency value={account.accruedCommission} />
              </span>
            </div>
          </div>
          <Button
            id="repay-early"
            variant="secondary"
            className="mt-4 h-10 w-[184px]"
            disabled={account.outstanding <= 0}
            onClick={showOutOfScopeToast}
          >
            Погасить досрочно
          </Button>
        </Card>
        </div>
      </div>

      <Card padding="px-6 pb-3 pt-5">
        <AdvancesTable
          advances={account.advances}
          canRequestAdvance={canRequestAdvance}
          onRequestAdvance={() => setPage('new-advance')}
        />
      </Card>

      <div className="flex flex-wrap items-start justify-between gap-3 text-[14px] leading-[19px]">
        <p className="text-muted">Погашение авансов происходит автоматически из стриминговых доходов.</p>
        <button type="button" className="font-medium text-brand" onClick={showOutOfScopeToast}>
          Есть вопросы? Напишите нам →
        </button>
      </div>
    </div>
  );
}
