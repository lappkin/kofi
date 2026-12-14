import { useMemo, useState, type InputHTMLAttributes } from 'react';
import { AssetIcon } from './AssetIcon';
import { icons } from './icons';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { findBankByBik, suggestBanksByBik } from '@/data/bankDirectory';
import {
  isBankFormValid,
  validateBankForm,
  type BankFormValues,
} from '@/lib/bankAccounts';
import type { BankAccount } from '@/data/mockData';
import { DEMO_BANK_SAVE_FAIL_ACCOUNT_SUFFIX } from '@/state/PrototypeContext';

export type BankDetailsFormMode = 'add' | 'edit';

type Props = {
  mode: BankDetailsFormMode;
  initial?: Pick<
    BankAccount,
    'accountNumber' | 'bik' | 'bankName' | 'correspondentAccount'
  > | null;
  onClose: () => void;
  onSave: (values: Omit<BankAccount, 'id' | 'isDefault'>) => void | Promise<void>;
};

const EMPTY: BankFormValues = {
  accountNumber: '',
  bik: '',
  bankName: '',
  correspondentAccount: '',
};

export function BankDetailsForm({ mode, initial, onClose, onSave }: Props) {
  const [values, setValues] = useState<BankFormValues>(() =>
    initial
      ? {
          accountNumber: initial.accountNumber,
          bik: initial.bik,
          bankName: initial.bankName,
          correspondentAccount: initial.correspondentAccount,
        }
      : EMPTY,
  );
  const [touched, setTouched] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bikLookup, setBikLookup] = useState<'idle' | 'loading' | 'not_found' | 'dadata_error' | 'ok'>(
    'idle',
  );
  const [saveError, setSaveError] = useState<string | null>(null);

  const errors = useMemo(() => validateBankForm(values), [values]);
  const valid = isBankFormValid(values);
  const dirty =
    mode === 'add' ||
    !initial ||
    values.accountNumber !== initial.accountNumber ||
    values.bik !== initial.bik ||
    values.bankName !== initial.bankName ||
    values.correspondentAccount !== initial.correspondentAccount;

  const suggestions = useMemo(() => suggestBanksByBik(values.bik), [values.bik]);
  const canSubmit = valid && dirty && !saving && bikLookup !== 'loading' && bikLookup !== 'dadata_error';

  function setAccountNumber(raw: string) {
    setValues((v) => ({ ...v, accountNumber: raw.replace(/\D/g, '').slice(0, 20) }));
  }

  function setBik(raw: string) {
    const bik = raw.replace(/\D/g, '').slice(0, 9);
    setSaveError(null);

    // Демо-триггеры макета §06: 000000000 = Not Found; 999999999 = DaData Error
    if (bik.length === 9 && bik === '999999999') {
      setBikLookup('dadata_error');
      setValues((v) => ({ ...v, bik, bankName: '', correspondentAccount: '' }));
      setShowSuggestions(false);
      return;
    }
    if (bik.length === 9 && bik === '000000000') {
      setBikLookup('not_found');
      setValues((v) => ({ ...v, bik, bankName: '', correspondentAccount: '' }));
      setShowSuggestions(false);
      return;
    }

    if (bik.length === 9) {
      setBikLookup('loading');
      setValues((v) => ({ ...v, bik, bankName: '', correspondentAccount: '' }));
      window.setTimeout(() => {
        const known = findBankByBik(bik);
        if (!known) {
          setBikLookup('not_found');
          setValues((v) => ({ ...v, bik, bankName: '', correspondentAccount: '' }));
        } else {
          setBikLookup('ok');
          setValues((v) => ({
            ...v,
            bik,
            bankName: known.bankName,
            correspondentAccount: known.correspondentAccount,
          }));
        }
      }, 450);
      setShowSuggestions(false);
      return;
    }

    setBikLookup(bik.length ? 'idle' : 'idle');
    const known = findBankByBik(bik);
    setValues((v) => ({
      ...v,
      bik,
      bankName: known?.bankName ?? '',
      correspondentAccount: known?.correspondentAccount ?? '',
    }));
    setShowSuggestions(true);
  }

  function pickSuggestion(bik: string) {
    const known = findBankByBik(bik);
    if (!known) return;
    setValues((v) => ({
      ...v,
      bik: known.bik,
      bankName: known.bankName,
      correspondentAccount: known.correspondentAccount,
    }));
    setShowSuggestions(false);
  }

  async function handleSubmit() {
    setTouched(true);
    setSaveError(null);
    if (!canSubmit) return;
    setSaving(true);
    try {
      await new Promise((r) =>
        window.setTimeout(
          r,
          values.accountNumber.endsWith(DEMO_BANK_SAVE_FAIL_ACCOUNT_SUFFIX) ? 400 : 0,
        ),
      );
      await onSave({
        accountNumber: values.accountNumber,
        bik: values.bik,
        bankName: values.bankName,
        correspondentAccount: values.correspondentAccount,
      });
      onClose();
    } catch {
      setSaveError('Не удалось сохранить реквизиты. Попробуйте ещё раз');
    } finally {
      setSaving(false);
    }
  }

  const title = mode === 'edit' ? 'Редактирование реквизитов' : 'Добавление реквизитов';
  const description =
    mode === 'edit'
      ? 'Измените реквизиты счёта для получения аванса'
      : 'Укажите реквизиты счёта для получения аванса';

  return (
    <Modal title={title} onClose={() => !saving && onClose()}>
      <p className="text-[14px] leading-5 text-muted">{description}</p>

      <div className="mt-4 space-y-3">
        <Field
          label="Расчётный счёт"
          value={values.accountNumber}
          onChange={setAccountNumber}
          placeholder="Введите 20 цифр"
          hint="Укажите 20-значный номер счёта, а не номер карты"
          error={touched ? errors.accountNumber : undefined}
          disabled={saving}
          inputMode="numeric"
          autoComplete="off"
        />

        <div className="relative">
          <Field
            label="БИК"
            value={values.bik}
            onChange={setBik}
            placeholder="Введите БИК банка"
            error={touched ? errors.bik : undefined}
            disabled={saving}
            inputMode="numeric"
            autoComplete="off"
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => {
              window.setTimeout(() => setShowSuggestions(false), 150);
            }}
          />
          {bikLookup === 'loading' ? (
            <p className="mt-1 text-[13px] text-muted">Ищем банк…</p>
          ) : null}
          {bikLookup === 'not_found' ? (
            <p className="mt-1 text-[13px] text-[#F53C14]">Банк не найден. Проверьте БИК</p>
          ) : null}
          {bikLookup === 'dadata_error' ? (
            <p className="mt-1 text-[13px] text-[#F53C14]">
              Не удалось получить данные банка. Попробуйте ещё раз позже.
            </p>
          ) : null}
          {showSuggestions && suggestions.length > 0 && bikLookup !== 'not_found' && (
            <ul
              className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-[10px] border border-border bg-white py-1 shadow-lg"
              role="listbox"
            >
              {suggestions.map((entry) => (
                <li key={entry.bik}>
                  <button
                    type="button"
                    className="flex w-full flex-col items-start px-3 py-2 text-left hover:bg-brandtint"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      pickSuggestion(entry.bik);
                      setBikLookup('ok');
                    }}
                  >
                    <span className="text-[14px] font-medium text-ink">{entry.bik}</span>
                    <span className="text-[13px] text-muted">{entry.bankName}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Field
          label="Название банка"
          value={values.bankName}
          placeholder="Заполняется автоматически по БИК"
          disabled
          readOnly
          error={
            touched && bikLookup !== 'not_found' && bikLookup !== 'dadata_error'
              ? errors.bankName
              : undefined
          }
        />

        <Field
          label="Корреспондентский счёт"
          value={values.correspondentAccount}
          placeholder="Заполняется автоматически по БИК"
          disabled
          readOnly
          error={touched ? errors.correspondentAccount : undefined}
        />
      </div>

      {saveError ? (
        <div
          className="mt-4 flex items-start rounded-[12px] border border-[#F53C14] bg-[rgba(245,60,20,0.05)] p-3"
          role="alert"
        >
          <span className="flex min-h-8 min-w-8 items-center justify-center py-1 pl-1 pr-2">
            <AssetIcon src={icons.error} alt="" />
          </span>
          <p className="flex min-h-8 flex-1 items-center px-1 py-1 text-[18px] font-medium leading-[22px] text-black">
            {saveError}
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" className="h-10" disabled={saving} onClick={onClose}>
          Отмена
        </Button>
        <Button className="h-10" disabled={!canSubmit} onClick={() => void handleSubmit()}>
          {saving ? 'Сохраняем…' : 'Подтвердить'}
        </Button>
      </div>
    </Modal>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  disabled,
  readOnly,
  inputMode,
  autoComplete,
  onFocus,
  onBlur,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];
  autoComplete?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-muted">{label}</span>
      <input
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange?.(e.target.value)}
        className={`mt-1 h-11 w-full rounded-[10px] border bg-white px-3 text-[14px] text-ink outline-none placeholder:text-muted focus:border-brand disabled:cursor-not-allowed disabled:bg-bg disabled:text-muted ${
          error ? 'border-[#F53C14]' : 'border-border'
        }`}
      />
      {error ? (
        <span className="mt-1 block text-[13px] text-[#F53C14]">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-[13px] text-muted">{hint}</span>
      ) : null}
    </label>
  );
}
