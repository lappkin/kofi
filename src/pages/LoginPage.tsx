import { useState, type FormEvent } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { PasswordField } from '@/components/auth/PasswordField';
import { TextField } from '@/components/auth/TextField';
import { icons } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { isValidEmail } from '@/lib/authValidation';
import { usePrototype } from '@/state/PrototypeContext';

const SERVER_ERROR_EMAIL = 'server@error.test';
/** Figma Login / Server Error `78:10614` */
const SERVER_ERROR_MESSAGE = 'Не удалось войти в личный кабинет. Попробуйте ещё раз';

export function LoginPage() {
  const { login, startPasswordRecovery } = usePrototype();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError(undefined);

    const nextEmailError = !email.trim()
      ? 'Введите email'
      : !isValidEmail(email)
        ? 'Введите корректный email'
        : undefined;
    const nextPasswordError = !password ? 'Введите пароль' : undefined;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) return;

    setSubmitting(true);
    window.setTimeout(() => {
      // Демо Server Error (Figma `78:10614`): email server@error.test
      if (email.trim().toLowerCase() === SERVER_ERROR_EMAIL) {
        setSubmitting(false);
        setFormError(SERVER_ERROR_MESSAGE);
        return;
      }
      const result = login(email, password);
      setSubmitting(false);
      if (!result.ok) {
        setFormError(result.error);
      }
    }, 280);
  };

  return (
    <AuthShell>
      <form className="flex w-full flex-col items-center gap-8" onSubmit={onSubmit} noValidate>
        <header className="flex w-full flex-col gap-3 text-center">
          <h1 className="w-full text-[30px] font-medium leading-[40px] text-black">
            Вход в личный кабинет
          </h1>
          <p className="w-full text-[14px] font-normal leading-5 text-[#9D9D9C]">
            Введите email и пароль
          </p>
        </header>

        <div className="flex w-full flex-col gap-6">
          <div className="flex w-full flex-col gap-5">
            <TextField
              label="Email"
              name="email"
              autoComplete="username"
              placeholder="Введите email"
              value={email}
              error={emailError}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(undefined);
                setFormError(undefined);
              }}
            />
            <PasswordField
              label="Пароль"
              name="password"
              autoComplete="current-password"
              placeholder="Введите пароль"
              value={password}
              error={passwordError ?? formError}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordError(undefined);
                setFormError(undefined);
              }}
            />
          </div>

          <button
            type="button"
            className="self-start text-[14px] font-normal leading-5 text-[#2A77EF]"
            onClick={() => startPasswordRecovery(email)}
          >
            Не помню пароль
          </button>

          <Button
            type="submit"
            className="!h-14 !min-h-[56px] w-full !rounded-[16px] !bg-[#2C1249] px-6 !text-[16px] !font-medium !leading-6 hover:!bg-[#24103c]"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? (
              <img src={icons.spinner} alt="" className="size-5 animate-spin" aria-hidden />
            ) : (
              'Войти'
            )}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
