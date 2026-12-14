import { useMemo, useState, type FormEvent } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { PasswordField } from '@/components/auth/PasswordField';
import { TextField } from '@/components/auth/TextField';
import { icons } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { DEMO_CLIENT, INVITE_EMAIL } from '@/data/mockData';
import { isPasswordValid, passwordChecks } from '@/lib/authValidation';
import { usePrototype } from '@/state/PrototypeContext';

/** Демо Server Error (Figma `79:10674`): пароль ServerErr1 */
const SERVER_ERROR_PASSWORD = 'ServerErr1';
const SERVER_ERROR_MESSAGE = 'Не удалось зарегистрироваться. Попробуйте ещё раз';

function RuleRow({ ok, label, active }: { ok: boolean; label: string; active: boolean }) {
  const color = !active ? 'text-muted' : ok ? 'text-greentext' : 'text-[#F53C14]';
  return (
    <li className={`flex items-center gap-2 text-[13px] leading-4 ${color}`}>
      {active ? (
        <span
          className={`flex size-4 items-center justify-center rounded-full text-[10px] font-bold text-white ${
            ok ? 'bg-green' : 'bg-[#F53C14]'
          }`}
          aria-hidden
        >
          {ok ? '✓' : '!'}
        </span>
      ) : null}
      {label}
    </li>
  );
}

function AuthFooter({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 text-[14px] leading-5 text-muted">
      <p>
        Уже есть аккаунт?{' '}
        <button type="button" className="text-[#2A77EF] hover:underline" onClick={onLogin}>
          Войти
        </button>
      </p>
      <p className="text-center">
        Не можете войти? Свяжитесь с менеджером
      </p>
      <a className="text-[#2A77EF] hover:underline" href="tel:+79687371888">
        8 968 737 18 88
      </a>
    </div>
  );
}

/** Регистрация / установка пароля / невалидная ссылка — макеты §01. */
export function RegisterPage({
  mode,
}: {
  mode: 'register' | 'set-password' | 'invalid-link';
}) {
  const { register, setNewPassword, setPage, recoveryEmail } = usePrototype();
  const presetEmail = mode === 'set-password' ? recoveryEmail || DEMO_CLIENT.email : INVITE_EMAIL;
  const [email] = useState(presetEmail);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const checks = useMemo(() => passwordChecks(password), [password]);
  const rulesActive = password.length > 0;
  const rulesOk = isPasswordValid(password);
  const canSubmit = rulesOk && confirm.length > 0 && !submitting;

  if (mode === 'invalid-link') {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-7">
          <header className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-[30px] font-bold leading-9 text-ink">Регистрация</h1>
            <p className="text-[14px] leading-5 text-muted">
              Придумайте пароль для личного кабинета
            </p>
          </header>

          <div
            className="flex w-full items-start rounded-xl border border-[#F53C14] bg-[rgba(245,60,20,0.05)] p-3"
            role="alert"
          >
            <div className="flex min-h-8 min-w-8 items-center justify-center pl-1 pr-2">
              <img src={icons.error} alt="" className="size-6" width={24} height={24} />
            </div>
            <div className="flex min-h-8 flex-1 flex-col justify-center gap-0.5 pr-3 pl-1">
              <p className="text-[18px] font-normal leading-[22px] text-black">
                Не удалось продолжить регистрацию
              </p>
              <p className="text-[14px] font-normal leading-5 text-black">Свяжитесь с менеджером</p>
            </div>
          </div>

          <AuthFooter onLogin={() => setPage('login')} />
        </div>
      </AuthShell>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setConfirmError(undefined);
    setEmailError(undefined);
    setFormError(undefined);

    if (!rulesOk) return;
    if (password !== confirm) {
      setConfirmError('Пароли не совпадают');
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      // Демо Server Error (Figma `79:10674`)
      if (mode === 'register' && password === SERVER_ERROR_PASSWORD) {
        setSubmitting(false);
        setConfirmError(SERVER_ERROR_MESSAGE);
        return;
      }
      const result =
        mode === 'set-password' ? setNewPassword(email, password) : register(email, password);
      setSubmitting(false);
      if (!result.ok) {
        if (result.field === 'email') setEmailError(result.error);
        else if (result.field === 'form' || !result.field) setConfirmError(result.error);
        else setFormError(result.error);
      }
    }, 280);
  };

  return (
    <AuthShell>
      <form className="flex flex-col gap-8" onSubmit={onSubmit} noValidate>
        <header className="flex flex-col gap-2 text-center">
          <h1 className="text-[30px] font-bold leading-9 text-ink">Регистрация</h1>
          <p className="text-[14px] leading-5 text-muted">Придумайте пароль для личного кабинета</p>
        </header>

        <div className="flex flex-col gap-5">
          <TextField
            label="Email"
            name="email"
            value={email}
            disabled
            error={emailError}
            autoComplete="username"
          />

          <div className="flex flex-col gap-2">
            <PasswordField
              label="Новый пароль"
              name="new-password"
              autoComplete="new-password"
              placeholder="Придумайте пароль"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFormError(undefined);
                setConfirmError(undefined);
              }}
            />
            <ul className="flex flex-col gap-1.5 pt-1">
              <RuleRow active={rulesActive} ok={checks.minLength} label="Минимум 8 символов" />
              <RuleRow
                active={rulesActive}
                ok={checks.hasUppercase}
                label="Хотя бы одна заглавная буква"
              />
              <RuleRow active={rulesActive} ok={checks.hasDigit} label="Хотя бы одна цифра" />
            </ul>
          </div>

          <PasswordField
            label="Подтверждение пароля"
            name="confirm-password"
            autoComplete="new-password"
            placeholder="Повторите пароль"
            value={confirm}
            error={confirmError}
            onChange={(e) => {
              setConfirm(e.target.value);
              setConfirmError(undefined);
            }}
          />

          {formError ? <p className="text-[14px] leading-5 text-[#F53C14]">{formError}</p> : null}

          <Button type="submit" className="w-full !h-14 !min-h-[56px] !rounded-[16px]" disabled={!canSubmit}>
            {submitting ? (
              <img src={icons.spinner} alt="" className="size-5 animate-spin" aria-hidden />
            ) : (
              'Зарегистрироваться'
            )}
          </Button>
        </div>

        <AuthFooter onLogin={() => setPage('login')} />
      </form>
    </AuthShell>
  );
}
