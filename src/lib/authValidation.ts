export type PasswordChecks = {
  minLength: boolean;
  hasUppercase: boolean;
  hasDigit: boolean;
};

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Простая проверка формата — как в макете «Введите корректный email».
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function passwordChecks(password: string): PasswordChecks {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-ZА-Я]/.test(password),
    hasDigit: /\d/.test(password),
  };
}

export function isPasswordValid(password: string): boolean {
  const checks = passwordChecks(password);
  return checks.minLength && checks.hasUppercase && checks.hasDigit;
}
