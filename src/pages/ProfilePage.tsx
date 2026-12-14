import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  ImageIcon,
  Paperclip,
  X,
} from 'lucide-react';
import { AssetIcon } from '@/components/AssetIcon';
import { BankDetailsForm } from '@/components/BankDetailsForm';
import { icons } from '@/components/icons';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  inferProfileDocumentsState,
  profileDocumentsOnly,
  type UploadedDocument,
} from '@/data/mockData';
import { maskAccountNumber } from '@/lib/bankAccounts';
import {
  DEMO_BANK_LOAD_FAIL_ACCOUNT_SUFFIX,
  usePrototype,
  type ProfileBankFeedback,
} from '@/state/PrototypeContext';
import type { BankAccount } from '@/data/mockData';
import successCheck from '@/assets/success-check-32.svg';

const BANK_FEEDBACK_COPY: Record<
  Exclude<ProfileBankFeedback, 'none'>,
  { tone: 'success' | 'error'; title: string }
> = {
  'primary-changed': { tone: 'success', title: 'Основные реквизиты обновлены' },
  'add-success': { tone: 'success', title: 'Реквизиты успешно добавлены' },
  'edit-success': { tone: 'success', title: 'Реквизиты успешно обновлены' },
  'primary-error': {
    tone: 'error',
    title: 'Не удалось изменить основные реквизиты. Попробуйте ещё раз',
  },
};

const BANK_LOAD_MS = 600;
const BANK_FEEDBACK_VISIBLE_MS = 3500;

type ProfilePersonGroup = {
  personId: string;
  name: string;
  role: string;
  sharePercent: number;
  slots: UploadedDocument[];
};

function groupProfilePeople(docs: UploadedDocument[]): ProfilePersonGroup[] {
  const order: string[] = [];
  const map = new Map<string, ProfilePersonGroup>();
  for (const doc of docs) {
    if (!doc.personId) continue;
    let group = map.get(doc.personId);
    if (!group) {
      group = {
        personId: doc.personId,
        name: doc.personName ?? doc.personId,
        role: doc.personRole ?? '',
        sharePercent: doc.personSharePercent ?? 0,
        slots: [],
      };
      map.set(doc.personId, group);
      order.push(doc.personId);
    }
    group.slots.push(doc);
  }
  return order.map((id) => map.get(id)!);
}

function personBadge(slots: UploadedDocument[]): { label: string; className: string } {
  if (slots.length === 0 || slots.every((s) => s.status === 'missing')) {
    return { label: 'Требуется загрузка', className: 'bg-[#F53C14]/15 text-[#F53C14]' };
  }
  if (slots.some((s) => s.status === 'rejected' || s.status === 'missing')) {
    return { label: 'Требуется загрузка', className: 'bg-[#F53C14]/15 text-[#F53C14]' };
  }
  if (slots.every((s) => s.status === 'verified')) {
    return { label: 'Верифицированы', className: 'bg-[#2FC26E]/15 text-[#2FC26E]' };
  }
  return { label: 'На рассмотрении', className: 'bg-[#2A77EF]/15 text-[#2A77EF]' };
}

function defaultOpenMap(people: ProfilePersonGroup[]): Record<string, boolean> {
  const state = inferProfileDocumentsState(people.flatMap((p) => p.slots));
  const next: Record<string, boolean> = {};
  for (const person of people) {
    const badge = personBadge(person.slots).label;
    if (state === 'missing') {
      next[person.personId] = true;
    } else if (state === 'partially-rejected') {
      next[person.personId] = badge === 'Требуется загрузка';
    } else {
      next[person.personId] = false;
    }
  }
  return next;
}

export function ProfilePage() {
  const {
    account,
    addBankAccount,
    setPrimaryBankAccount,
    showOutOfScopeToast,
    profileBankView,
    setProfileBankView,
    profileBankFeedback,
    setProfileBankFeedback,
    setPage,
    profileTab,
    setProfileTab,
  } = usePrototype();
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<BankAccount | null>(null);
  const bankLoadTimer = useRef<number | null>(null);
  const bankFeedbackTimer = useRef<number | null>(null);

  const client = account.client;
  const banks = account.bankAccounts;
  const profileDocs = useMemo(
    () => profileDocumentsOnly(account.documents),
    [account.documents],
  );
  const people = useMemo(() => groupProfilePeople(profileDocs), [profileDocs]);
  const docsStateKey = inferProfileDocumentsState(profileDocs) ?? 'none';

  const [openByPerson, setOpenByPerson] = useState<Record<string, boolean>>(() =>
    defaultOpenMap(people),
  );

  useEffect(() => {
    setOpenByPerson(defaultOpenMap(people));
  }, [docsStateKey]); // eslint-disable-line react-hooks/exhaustive-deps -- reset expand on state chip only

  const runBankLoad = useCallback(() => {
    if (bankLoadTimer.current !== null) window.clearTimeout(bankLoadTimer.current);
    setProfileBankView('loading');
    bankLoadTimer.current = window.setTimeout(() => {
      const fail = account.bankAccounts.some((b) =>
        b.accountNumber.endsWith(DEMO_BANK_LOAD_FAIL_ACCOUNT_SUFFIX),
      );
      setProfileBankView(fail ? 'load-error' : 'ready');
      bankLoadTimer.current = null;
    }, BANK_LOAD_MS);
  }, [account.bankAccounts, setProfileBankView]);

  useEffect(() => {
    return () => {
      if (bankLoadTimer.current !== null) window.clearTimeout(bankLoadTimer.current);
      if (bankFeedbackTimer.current !== null) window.clearTimeout(bankFeedbackTimer.current);
    };
  }, []);

  useEffect(() => {
    if (bankFeedbackTimer.current !== null) {
      window.clearTimeout(bankFeedbackTimer.current);
      bankFeedbackTimer.current = null;
    }
    if (
      profileBankFeedback === 'primary-changed' ||
      profileBankFeedback === 'add-success' ||
      profileBankFeedback === 'edit-success'
    ) {
      bankFeedbackTimer.current = window.setTimeout(() => {
        setProfileBankFeedback('none');
        bankFeedbackTimer.current = null;
      }, BANK_FEEDBACK_VISIBLE_MS);
    }
  }, [profileBankFeedback, setProfileBankFeedback]);

  function openAdd() {
    setEditTarget(null);
    setModalMode('add');
  }

  function openEdit(bank: BankAccount) {
    setEditTarget(bank);
    setModalMode('edit');
  }

  function closeModal() {
    setModalMode(null);
    setEditTarget(null);
  }

  const feedback =
    profileBankFeedback !== 'none' ? BANK_FEEDBACK_COPY[profileBankFeedback] : null;

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-4">
      {feedback ? (
        <ProfileBankBanner
          tone={feedback.tone}
          title={feedback.title}
          onDismiss={() => setProfileBankFeedback('none')}
        />
      ) : null}

      <PageHeader title="Профиль" subtitle="Данные клиента и банковские реквизиты" />

      <div
        role="tablist"
        aria-label="Разделы профиля"
        className="flex gap-8 border-b border-[#D0D0D0]/50"
      >
        <TabButton
          active={profileTab === 'personal'}
          onClick={() => setProfileTab('personal')}
          label="Персональные данные"
        />
        <TabButton
          active={profileTab === 'requisites'}
          onClick={() => {
            setProfileTab('requisites');
            runBankLoad();
          }}
          label="Реквизиты"
        />
      </div>

      {profileTab === 'personal' ? (
        <div className="flex flex-col gap-4">
          <Card className="rounded-[16px]" padding="p-6">
            <h2 className="text-[20px] font-semibold leading-[29px] text-ink">
              Информация о клиенте
            </h2>
            <div className="mt-5 grid gap-x-6 gap-y-4 md:grid-cols-2">
              <Field label="Юридическое лицо" value={client.legalName} />
              <Field label="ФИО" value={client.fullName} />
              <Field label="ИНН / КПП" value={`${client.inn} / ${client.kpp}`} />
              <Field label="E-mail" value={client.email} />
              <Field label="Юридический адрес" value={client.legalAddress} />
              <Field label="Телефон" value={client.phone} />
            </div>
            <div className="mt-5 border-t border-[#E2E5EA] pt-4">
              <p className="text-[13px] leading-[18px] text-[#666A73]">
                Для изменения персональных данных свяжитесь с вашим менеджером
              </p>
            </div>
          </Card>

          <Card className="rounded-[16px]" padding="p-6">
            <h2 className="text-[20px] font-semibold leading-[29px] text-ink">Документы</h2>
            <div className="mt-5 flex flex-col gap-8">
              {people.length === 0 ? (
                <div>
                  <p className="text-[14px] leading-5 text-muted">Документы ещё не загружены</p>
                  <Button
                    className="mt-4 h-10"
                    onClick={() => {
                      setPage('new-advance');
                    }}
                  >
                    Загрузить документы
                  </Button>
                </div>
              ) : (
                people.map((person) => {
                  const open = openByPerson[person.personId] ?? false;
                  const badge = personBadge(person.slots);
                  const showHints = person.slots.every((s) => s.status === 'missing');
                  return (
                    <div key={person.personId} className="flex flex-col gap-5">
                      <button
                        type="button"
                        className="flex w-full items-center justify-between gap-4 rounded-[12px] bg-[#F8F9FA] p-4 text-left"
                        onClick={() =>
                          setOpenByPerson((prev) => ({
                            ...prev,
                            [person.personId]: !open,
                          }))
                        }
                        aria-expanded={open}
                      >
                        <span className="min-w-0">
                          <span className="block text-[20px] font-semibold leading-7 text-[#202124]">
                            {person.name}
                          </span>
                          <span className="mt-1 block text-[14px] leading-5 text-[#5C606A]">
                            {person.role}
                            {person.sharePercent > 0 ? ` · доля ${person.sharePercent}%` : ''}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3">
                          <span
                            className={`inline-flex items-center rounded-[8px] px-3 py-1 text-[12px] font-medium leading-4 ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                          {open ? (
                            <ChevronUp className="size-5 text-[#9D9D9C]" strokeWidth={1.75} />
                          ) : (
                            <ChevronDown className="size-5 text-[#9D9D9C]" strokeWidth={1.75} />
                          )}
                        </span>
                      </button>

                      {open && (
                        <div className="rounded-[20px] bg-white p-5">
                          <div className="flex flex-col gap-2">
                            <h3 className="text-[18px] font-semibold leading-6 text-[#202124]">
                              Паспорт РФ
                            </h3>
                            {showHints && (
                              <>
                                <p className="text-[14px] leading-5 text-[#5C606A]">
                                  Загрузите сканы или фото без бликов и посторонних предметов
                                </p>
                                <p className="text-[13px] leading-[18px] text-[#5C606A]">
                                  Формат файла — JPG, JPEG, PNG, PDF. Размер не более 10 МБ
                                </p>
                              </>
                            )}
                          </div>
                          <div className="mt-4 flex flex-col gap-3">
                            {person.slots.map((slot) => (
                              <ProfileDocSlot
                                key={slot.id}
                                doc={slot}
                                onAction={showOutOfScopeToast}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      ) : (
        <Card className="rounded-[16px]" padding="p-6">
          <h2 className="text-[20px] font-semibold leading-[29px] text-ink">
            Банковские реквизиты
          </h2>
          <p className="mt-5 text-[14px] leading-5 text-[#666A73]">
            Для новых авансов по умолчанию используем основные реквизиты
          </p>

          {profileBankView === 'loading' ? (
            <div className="mt-5 flex flex-col gap-3">
              <div className="h-24 w-full rounded-[8px] bg-[#E5E6E9]" aria-hidden />
              <div className="h-24 w-full rounded-[8px] bg-[#E5E6E9]" aria-hidden />
            </div>
          ) : profileBankView === 'load-error' ? (
            <div
              className="mt-5 flex items-start rounded-[12px] border border-[#F53C14] bg-[rgba(245,60,20,0.05)] p-3"
              role="alert"
            >
              <span className="flex min-h-8 min-w-8 items-center justify-center py-1 pl-1 pr-2">
                <AssetIcon src={icons.error} alt="" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="px-1 py-1 text-[18px] font-medium leading-[22px] text-black">
                  Не удалось загрузить банковские реквизиты
                </p>
                <div className="pb-1 pl-1 pt-2">
                  <Button
                    variant="secondary"
                    className="!h-10 min-h-[40px] min-w-[128px] !rounded-[12px] border-0 !bg-[#D0D0D0]/50 px-4 text-black hover:!bg-[#D0D0D0]/70"
                    onClick={runBankLoad}
                  >
                    Повторить
                  </Button>
                </div>
              </div>
            </div>
          ) : banks.length > 0 ? (
            <div className="mt-5 space-y-3">
              {banks.map((bank) => (
                <div
                  key={bank.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border bg-white p-[17px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-semibold leading-5 text-ink">
                        {bank.bankName}
                      </p>
                      {bank.isDefault && (
                        <span className="inline-flex h-6 items-center rounded-full bg-[#2FC26E]/15 px-2.5 text-[12px] font-medium text-[#2FC26E]">
                          Основные
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[14px] leading-5 text-muted">
                      Расчётный счёт: {maskAccountNumber(bank.accountNumber)}
                    </p>
                    <p className="mt-1 text-[14px] leading-5 text-muted">БИК: {bank.bik}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {!bank.isDefault ? (
                      <Button
                        variant="secondary"
                        className="!h-10 min-h-[40px] !rounded-[12px] border-0 !bg-[#D0D0D0]/50 px-4 text-black hover:!bg-[#D0D0D0]/70"
                        onClick={() => setPrimaryBankAccount(bank.id)}
                      >
                        Сделать основными
                      </Button>
                    ) : null}
                    <Button
                      variant="secondary"
                      className="!h-10 min-h-[40px] !rounded-[12px] border-0 !bg-[#D0D0D0]/50 px-4 text-black hover:!bg-[#D0D0D0]/70"
                      onClick={() => openEdit(bank)}
                    >
                      Редактировать
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <p className="text-[16px] font-semibold leading-6 text-ink">
                Банковские реквизиты отсутствуют
              </p>
              <p className="mt-1 text-[14px] leading-5 text-muted">
                Укажите счёт, на который мы перечислим аванс
              </p>
            </div>
          )}

          <Button
            variant="secondary"
            className="mt-5 !h-10 min-h-[40px] !rounded-[12px] border-0 !bg-[#D0D0D0]/50 px-4 text-black hover:!bg-[#D0D0D0]/70"
            onClick={openAdd}
          >
            Добавить реквизиты
          </Button>
        </Card>
      )}

      {modalMode && (
        <BankDetailsForm
          mode={modalMode}
          initial={editTarget}
          onClose={closeModal}
          onSave={async (values) => {
            addBankAccount(values, editTarget?.id ?? null);
            closeModal();
          }}
        />
      )}
    </div>
  );
}

function ProfileBankBanner({
  tone,
  title,
  onDismiss,
}: {
  tone: 'success' | 'error';
  title: string;
  onDismiss: () => void;
}) {
  const isSuccess = tone === 'success';
  return (
    <div
      className={`flex w-full items-start rounded-[12px] border p-3 ${
        isSuccess
          ? 'border-[#2FC26E] bg-[rgba(47,194,110,0.1)]'
          : 'border-[#F53C14] bg-[rgba(245,60,20,0.05)]'
      }`}
      role="status"
    >
      <span className="flex min-h-8 min-w-8 items-center justify-center py-1 pl-1 pr-2">
        {isSuccess ? (
          <img src={successCheck} alt="" width={24} height={24} className="size-6" />
        ) : (
          <AssetIcon src={icons.error} alt="" />
        )}
      </span>
      <div className="flex min-h-8 min-w-0 flex-1 items-center px-1 py-1 pr-3">
        <p className="text-[18px] font-medium leading-[22px] text-black">{title}</p>
      </div>
      <button
        type="button"
        className="flex size-8 shrink-0 items-center justify-center rounded-[8px] text-[#9D9D9C] hover:bg-black/5 hover:text-ink"
        aria-label="Скрыть"
        onClick={onDismiss}
      >
        <X className="size-5" strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`-mb-px border-b-2 pb-4 text-[16px] leading-6 transition-colors ${
        active
          ? 'border-black font-medium text-black'
          : 'border-transparent font-normal text-[#9D9D9C] hover:text-ink'
      }`}
    >
      {label}
    </button>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] leading-[18px] text-[#666A73]">{label}</p>
      <p className="mt-1 break-words text-[14px] font-medium leading-5 text-[#202124]">{value}</p>
    </div>
  );
}

function ProfileDocSlot({
  doc,
  onAction,
}: {
  doc: UploadedDocument;
  onAction: () => void;
}) {
  const isEmpty = doc.status === 'missing';
  const isRejected = doc.status === 'rejected';
  const isVerified = doc.status === 'verified';
  const borderClass = isRejected
    ? 'border-solid border-[#9D9D9C]'
    : isEmpty
      ? 'border-dashed border-[#9D9D9C]'
      : 'border-solid border-[#9D9D9C]';

  const statusLabel =
    doc.status === 'verified'
      ? 'Подтверждён'
      : doc.status === 'rejected'
        ? 'Отклонён'
        : doc.status === 'uploaded'
          ? 'Файл загружен'
          : null;

  return (
    <div className={`rounded-[16px] border bg-white ${isEmpty ? 'p-4' : 'p-6'} ${borderClass}`}>
      {isEmpty ? (
        <div className="flex flex-col items-start">
          <p className="text-[16px] font-medium leading-6 text-[#202124]">
            {doc.slotTitle ?? doc.name}
          </p>
          <button
            type="button"
            className="mt-3 inline-flex h-10 min-w-[128px] items-center justify-center gap-0.5 rounded-[12px] bg-[#D0D0D0]/50 px-4 text-[14px] font-semibold leading-5 text-black"
            onClick={onAction}
          >
            <Paperclip className="size-5" strokeWidth={1.75} aria-hidden />
            <span className="px-1">Загрузить</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-start">
          <p className="text-[16px] font-medium leading-6 text-[#202124]">
            {doc.slotTitle ?? doc.name}
          </p>
          {statusLabel && (
            <p className="mt-1 text-[14px] leading-5 text-[#9D9D9C]">{statusLabel}</p>
          )}

          <div className="mt-3 w-full border-b border-[#9D9D9C]/26 py-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                {isVerified ? (
                  <CheckCircle2
                    className="mt-0.5 size-6 shrink-0 text-[#2FC26E]"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                ) : isRejected ? (
                  <span
                    className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F53C14]/15 text-[14px] font-semibold text-[#F53C14]"
                    aria-hidden
                  >
                    !
                  </span>
                ) : (
                  <FileText
                    className="mt-0.5 size-6 shrink-0 text-[#9D9D9C]"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-[16px] leading-6 text-black">
                    {doc.fileName ?? doc.name}
                  </p>
                  {isRejected && doc.errorMessage ? (
                    <p className="text-[13px] leading-4 text-[#F53C14]">{doc.errorMessage}</p>
                  ) : doc.fileSizeLabel ? (
                    <p className="text-[13px] leading-4 text-[#9D9D9C]">{doc.fileSizeLabel}</p>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  className="inline-flex size-6 items-center justify-center text-[#9D9D9C] hover:text-[#202124]"
                  aria-label="Просмотреть"
                  onClick={onAction}
                >
                  <ImageIcon className="size-5" strokeWidth={1.75} />
                </button>
                {isRejected ? (
                  <button
                    type="button"
                    className="inline-flex size-6 items-center justify-center text-[#9D9D9C] hover:text-[#202124]"
                    aria-label="Удалить файл"
                    onClick={onAction}
                  >
                    <X className="size-5" strokeWidth={1.75} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="inline-flex size-6 items-center justify-center text-[#9D9D9C] hover:text-[#202124]"
                    aria-label="Открыть"
                    onClick={onAction}
                  >
                    <Eye className="size-5" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {isRejected && (
            <>
              <button
                type="button"
                className="mt-4 inline-flex h-10 min-w-[128px] items-center justify-center gap-0.5 rounded-[12px] bg-[#D0D0D0]/50 px-4 text-[14px] font-semibold leading-5 text-black"
                onClick={onAction}
              >
                <Paperclip className="size-5" strokeWidth={1.75} aria-hidden />
                <span className="px-1">Загрузить повторно</span>
              </button>
              {doc.rejectionHint && (
                <p className="mt-2 text-[14px] leading-5 text-[#5C606A]">{doc.rejectionHint}</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
