export type AppPage =
  | 'landing'
  | 'landing-zvonko'
  | 'login'
  | 'register'
  | 'register-invalid'
  | 'set-password'
  | 'dashboard'
  | 'new-advance'
  | 'advances'
  | 'archive'
  | 'profile'
  | 'help';

const PAGES = new Set<AppPage>([
  'landing',
  'landing-zvonko',
  'login',
  'register',
  'register-invalid',
  'set-password',
  'dashboard',
  'new-advance',
  'advances',
  'archive',
  'profile',
  'help',
]);

/** Публичные страницы без сессии кабинета (лендинг + auth). */
export const PUBLIC_PAGES: AppPage[] = [
  'landing',
  'landing-zvonko',
  'login',
  'register',
  'register-invalid',
  'set-password',
];

export const AUTH_PAGES: AppPage[] = ['login', 'register', 'register-invalid', 'set-password'];
export const LANDING_PAGES: AppPage[] = ['landing', 'landing-zvonko'];

export function isLandingPage(page: AppPage): boolean {
  return LANDING_PAGES.includes(page);
}

export function isPublicPage(page: AppPage): boolean {
  return PUBLIC_PAGES.includes(page);
}

export function isAuthPage(page: AppPage): boolean {
  return AUTH_PAGES.includes(page);
}

export type RouteState = {
  page: AppPage;
  selectedAdvanceId: string | null;
};

export function parseLocationHash(hash = window.location.hash): RouteState {
  const raw = hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'dashboard', selectedAdvanceId: null };

  const [seg, id] = raw.split('/');
  if (!PAGES.has(seg as AppPage)) return { page: 'dashboard', selectedAdvanceId: null };

  const page = seg as AppPage;
  if (page === 'advances' && id) return { page, selectedAdvanceId: id };
  return { page, selectedAdvanceId: null };
}

export function hashForRoute(page: AppPage, selectedAdvanceId: string | null): string {
  if (page === 'advances' && selectedAdvanceId) return `#/advances/${selectedAdvanceId}`;
  return `#/${page}`;
}

export function routesEqual(a: RouteState, b: RouteState): boolean {
  return a.page === b.page && a.selectedAdvanceId === b.selectedAdvanceId;
}
