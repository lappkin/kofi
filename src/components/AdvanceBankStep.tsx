import { useState } from 'react';
import { BankDetailsForm } from './BankDetailsForm';
import { Button } from './ui/Button';
import { maskAccountNumber } from '@/lib/bankAccounts';
import { usePrototype } from '@/state/PrototypeContext';
import type { BankAccount } from '@/data/mockData';

const secondaryBtn =
  '!h-10 min-h-10 min-w-[128px] shrink-0 !rounded-[12px] !border-0 !bg-[#D0D0D080] !px-4 !font-medium !text-black hover:!bg-[#D0D0D0]';

/** Figma `17:3771` Bank Details / Default. */
export function AdvanceBankStep() {
  const {
    account,
    setSelectedBankAccountId,
    setPrimaryBankAccount,
    addBankAccount,
    confirmBankRequisites,
    bankError,
  } = usePrototype();

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<BankAccount | null>(null);

  const banks = [...account.bankAccounts].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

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

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col items-start gap-5 rounded-[16px] bg-white p-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-[20px] font-semibold leading-[29px] text-[#202124]">
            Банковские реквизиты
          </h2>
          <p className="text-[16px] font-normal leading-[23px] text-[#666A73]">
            Аванс перечислим на выбранный счёт.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          {banks.map((bank) => (
            <div
              key={bank.id}
              className="flex w-full items-center gap-3 rounded-[12px] border border-[#E5E6E9] bg-white p-4"
            >
              <button
                type="button"
                className="flex min-w-0 flex-1 flex-col items-start gap-2 text-left"
                onClick={() => setSelectedBankAccountId(bank.id)}
              >
                <span className="flex flex-wrap items-center gap-3">
                  <span className="text-[16px] font-medium leading-5 text-[#202124]">
                    {bank.bankName}
                  </span>
                  {bank.isDefault ? (
                    <span className="rounded-[8px] bg-[#2FC26E26] px-3 py-1 text-[12px] font-medium leading-4 text-[#2FC26E]">
                      Основные
                    </span>
                  ) : null}
                </span>
                <span className="text-[14px] font-normal leading-5 text-[#202124]">
                  Расчётный счёт: {maskAccountNumber(bank.accountNumber)}
                </span>
                <span className="text-[14px] font-normal leading-5 text-[#666A73]">
                  БИК: {bank.bik}
                </span>
              </button>
              {!bank.isDefault ? (
                <Button
                  variant="secondary"
                  className={secondaryBtn}
                  onClick={() => {
                    setPrimaryBankAccount(bank.id);
                    setSelectedBankAccountId(bank.id);
                  }}
                >
                  Сделать основными
                </Button>
              ) : null}
              <Button variant="secondary" className={secondaryBtn} onClick={() => openEdit(bank)}>
                Редактировать
              </Button>
            </div>
          ))}
        </div>

        {bankError ? (
          <p className="text-[14px] text-red-600" role="alert">
            {bankError}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-5">
          <Button
            className="!h-10 min-h-10 min-w-[128px] !rounded-[12px] !bg-[#2C1249] !px-4 !font-medium"
            onClick={confirmBankRequisites}
          >
            Подтвердить реквизиты
          </Button>
          <Button variant="secondary" className={secondaryBtn} onClick={openAdd}>
            Добавить реквизиты
          </Button>
        </div>
      </section>

      {modalMode ? (
        <BankDetailsForm
          mode={modalMode}
          initial={editTarget}
          onClose={closeModal}
          onSave={async (values) => {
            addBankAccount(values, editTarget?.id ?? null);
          }}
        />
      ) : null}
    </div>
  );
}
