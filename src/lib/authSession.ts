import { DEMO_CLIENT, DEMO_PASSWORD } from '@/data/mockData';

const AUTH_STORAGE_KEY = 'kofi-credo-auth';
const AUTH_STORAGE_VERSION = 1;

export type AuthSession = {
  version: number;
  isAuthenticated: boolean;
  email: string | null;
  /** Демо-хранилище паролей (без backend). */
  passwords: Record<string, string>;
  recoveryEmail: string | null;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function defaultAuthSession(): AuthSession {
  return {
    version: AUTH_STORAGE_VERSION,
    isAuthenticated: false,
    email: null,
    passwords: {
      [normalizeEmail(DEMO_CLIENT.email)]: DEMO_PASSWORD,
      // Приглашение ещё не зарегистрировано — пароля нет.
    },
    recoveryEmail: null,
  };
}

export function readAuthSession(): AuthSession {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return defaultAuthSession();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaultAuthSession();
    const state = parsed as AuthSession;
    if (state.version !== AUTH_STORAGE_VERSION) return defaultAuthSession();
    if (typeof state.isAuthenticated !== 'boolean') return defaultAuthSession();
    if (!state.passwords || typeof state.passwords !== 'object') return defaultAuthSession();
    return {
      version: AUTH_STORAGE_VERSION,
      isAuthenticated: state.isAuthenticated,
      email: typeof state.email === 'string' ? state.email : null,
      passwords: { ...defaultAuthSession().passwords, ...state.passwords },
      recoveryEmail: typeof state.recoveryEmail === 'string' ? state.recoveryEmail : null,
    };
  } catch {
    return defaultAuthSession();
  }
}

export function writeAuthSession(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function authEmailKey(email: string): string {
  return normalizeEmail(email);
}
