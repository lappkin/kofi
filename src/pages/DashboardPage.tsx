import { Briefcase, Clock } from 'lucide-react';
import { AdvancesTable } from '@/components/AdvancesTable';
import { Currency } from '@/components/Currency';
import { Informer } from '@/components/Informer';
import { Button } from '@/components/ui/Button';
import {
  APPLICATION_STATUS_LABELS,
  incompleteApplication,
  type AdvanceApplication,
} from '@/data/mockData';
import { MIN_ADVANCE_AMOUNT } from '@/lib/financialCalculations';
import {
  dashboardTableRows,
  showPreliminaryLimit,
} from '@/lib/status';
import { usePrototype } from '@/state/PrototypeContext';

function applicationInformer(app: AdvanceApplication): {
  title: string;
  description: string;
  step?: string;
  cta?: string;
  dismissible?: boolean;
} {
  if (app.status === 'needs_documents') {
    return {
      title: 'Загрузите документы',
      description: 'Чтобы продолжить оформление аванса, загрузите необходимые документы',
      step: 'Шаг 2 из 3',
      cta: 'Продолжить оформление',
    };
  }
  if (app.status === 'needs_bank_details') {
    return {
      title: 'Подтвердите реквизиты счёта',
      description: 'Проверьте и подтвердите банковские реквизиты для получения аванса',
      step: 'Шаг 3 из 3',
      cta: 'Продолжить оформление',
    };
  }
  if (app.status === 'under_review') {
    return {
      title: 'Заявка на рассмотрении',
      description: `Статус: ${APPLICATION_STATUS_LABELS.under_review}. Мы сообщим о решении в личном кабинете.`,
    };
  }
  if (app.status === 'approved') {
    return {
      title: 'Ваша заявка одобрена',
      description:
        'Проверьте условия аванса, при необходимости измените их и предоставьте дополнительные сведения',
      cta: 'Продолжить оформление',
    };
  }
  if (app.status === 'rejected') {
    return {
      title: 'Заявка на аванс не одобрена',
      description:
        'Свяжитесь с персональным менеджером, чтобы уточнить причину отказа и возможность повторной подачи заявки',
      dismissible: true,
    };
  }
  return {
    title: 'Заявка',
    description: APPLICATION_STATUS_LABELS[app.status],
  };
}

export function DashboardPage() {
  const {
    account,
    scenario,
    startOrResumeAdvance,
    dismissedInformerIds,
    dismissInformer,
    openAdvance,
  } = usePrototype();
  const preliminary = showPreliminaryLimit(account);
  const incomplete = incompleteApplication(account);
  const rejectedOnly =
    account.advances.length === 0 &&
    account.applications.length > 0 &&
    account.applications.every((app) => app.status === 'rejected');
  const approvedOnly =
    account.advances.length === 0 &&
    account.applications.some((app) => app.status === 'approved') &&
    !incomplete;
  /** Figma `166:17299` / `166:17447` Incomplete Docs|Bank — полный лимит без «/ total». */
  const incompleteFullLimit =
    Boolean(incomplete) &&
    account.advances.length === 0 &&
    account.availableLimit >= account.totalLimit;
  const showFullLimitCaption = approvedOnly || incompleteFullLimit;
  const tableRows = dashboardTableRows(account, {
    includeArchived: false,
    hideRejectedApplications: true,
  });
  const canRequestAdvance =
    !preliminary &&
    !incomplete &&
    !rejectedOnly &&
    !approvedOnly &&
    account.availableLimit >= MIN_ADVANCE_AMOUNT;
  const limitExhausted =
    !preliminary && !rejectedOnly && account.availableLimit < MIN_ADVANCE_AMOUNT;
  const availableRatio =
    account.totalLimit > 0 ? Math.min(1, Math.max(0, account.availableLimit / account.totalLimit)) : 0;

  /** Figma `12:11094` (сценарий «Все статусы») — без Informer между лимитом и таблицей. */
  const hideDashboardInformer = scenario === 'all-statuses';
  const reviewApp = account.applications.find((a) => a.status === 'under_review');
  const approvedApp = account.applications.find((a) => a.status === 'approved');
  const rejectedApp = account.applications.find((a) => a.status === 'rejected');
  const informerApp = hideDashboardInformer
    ? null
    : incomplete ?? approvedApp ?? (preliminary ? null : reviewApp) ?? rejectedApp ?? null;
  const informer =
    informerApp && !dismissedInformerIds.includes(informerApp.id)
      ? applicationInformer(informerApp)
      : null;

  const activeForRepay = account.advances.find((a) => a.outstanding > 0);

  return (
    <div className="mx-auto flex w-full max-w-[1090px] flex-col gap-[30px]">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[28px] font-medium leading-[33.5px] tracking-[-0.56px] text-black">
          Личный кабинет
        </h1>
        <p className="text-[14px] font-normal leading-normal text-[#9D9D9C]">
          Аванс в счёт ваших будущих доходов от стриминга
        </p>
      </header>

      <section className="flex flex-col gap-4 rounded-[24px] bg-white p-6">
        {rejectedOnly ? (
          <div className="flex min-h-[160px] flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-[#F2F3F5] text-[#9D9D9C]">
              <Clock className="size-6" strokeWidth={1.5} aria-hidden />
            </div>
            <p className="text-[16px] font-medium leading-6 text-ink">Здесь будет доступный лимит</p>
            <p className="mt-1.5 text-[14px] leading-5 text-muted">Появится сразу после одобрения</p>
          </div>
        ) : preliminary ? (
          <div className="flex w-full flex-col gap-2">
            <p className="text-[14px] font-medium leading-5 text-[#666A73]">Предварительный лимит</p>
            <p className="text-[44px] font-semibold leading-[54px] text-[#202124]">
              <Currency value={account.preliminaryLimit} />
            </p>
            <p className="text-[14px] font-normal leading-5 text-[#666A73]">
              Итоговый лимит станет доступен после рассмотрения заявки
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-[14px] font-medium leading-5 text-[#666A73]">Доступный лимит</p>
              <div className="flex flex-wrap items-baseline gap-2">
                <p
                  className={`text-[44px] leading-[54px] text-[#202124] ${
                    showFullLimitCaption ? 'font-semibold' : 'font-bold'
                  }`}
                >
                  <Currency value={account.availableLimit} />
                </p>
                {!showFullLimitCaption ? (
                  <>
                    <span className="text-[16px] leading-8 text-[#737380]">/</span>
                    <p className="text-[16px] leading-8 text-[#737380]">
                      <Currency value={account.totalLimit} />
                    </p>
                  </>
                ) : null}
              </div>
            </div>
            {/* Figma `84:12174` / `166:17299` — progress bar + caption when limit is fully available */}
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#E8E8E5]">
              <div
                className="h-full rounded-full bg-[#27B879]"
                style={{ width: `${availableRatio * 100}%` }}
              />
            </div>
            {showFullLimitCaption ? (
              <p className="text-[14px] leading-5 text-[#666A73]">Общий лимит доступен полностью</p>
            ) : null}
            {canRequestAdvance ? (
              <Button
                className="h-14 min-h-[56px] w-fit rounded-button bg-[#2C1249] px-6 text-[16px] font-medium leading-6 hover:bg-[#24103c]"
                onClick={startOrResumeAdvance}
              >
                Получить новый аванс
              </Button>
            ) : null}
          </>
        )}
      </section>

      {/* Figma `82:11843` — warning Informer between limit card and table */}
      {limitExhausted ? (
        <Informer
          title="Погасите часть задолженности, чтобы снова получать авансы"
          cta={activeForRepay ? 'Погасить задолженность' : undefined}
          onCta={activeForRepay ? () => openAdvance(activeForRepay.id) : undefined}
        />
      ) : null}

      {informer && informerApp && (
        <Informer
          title={informer.title}
          description={informer.description}
          step={informer.step}
          cta={informer.cta}
          onCta={informer.cta ? startOrResumeAdvance : undefined}
          onDismiss={
            informer.dismissible ? () => dismissInformer(informerApp.id) : undefined
          }
        />
      )}

      {rejectedOnly && tableRows.length === 0 ? (
        <section className="overflow-hidden rounded-[24px] bg-white p-6 shadow-[0px_4px_24px_0px_#0000000f]">
          <div className="w-full min-w-0">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-[22px] font-medium leading-[30px] tracking-[-0.22px] text-black">
                Мои авансы
              </h2>
            </div>
            <div className="flex min-h-[200px] flex-col items-center justify-center px-6 py-8 text-center">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-[#F2F3F5] text-[#9D9D9C]">
                <Briefcase className="size-5" strokeWidth={1.5} aria-hidden />
              </div>
              <p className="text-[16px] font-medium leading-6 text-black">
                У вас пока нет действующих авансов
              </p>
              <p className="mt-1.5 max-w-[360px] text-[14px] leading-5 text-[#666A73]">
                Отклонённые заявки доступны в разделе „Архив“
              </p>
            </div>
          </div>
        </section>
      ) : (
        <>
          <h2 className="text-[22px] font-medium leading-[30px] tracking-[-0.22px] text-black">
            Мои авансы
          </h2>
          <section className="overflow-hidden rounded-[24px] bg-white p-6 shadow-[0px_4px_24px_0px_#0000000f]">
            <AdvancesTable
              rows={tableRows}
              heading=""
              canRequestAdvance={canRequestAdvance}
              onRequestAdvance={startOrResumeAdvance}
            />
          </section>
        </>
      )}
    </div>
  );
}
