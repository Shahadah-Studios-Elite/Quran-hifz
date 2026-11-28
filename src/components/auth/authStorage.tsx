export interface LocalAccount {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
  snapshot: Record<string, string>;
}

export const USER_DATA_KEYS = [
  'qh-streak',
  'qh-last-visit-date',
  'qh-pages-today',
  'qh-daily-goal',
  'qh-mode',
  'qh-page',
  'qh-surah',
  'qh-reciter',
  'qh-site-theme',
  'qh-arabic-font',
  'qh-font-scale',
  'qh-night-mushaf',
];

export async function hashPassword(password: string): Promise<string> {
  const encoded = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function loadAccounts(): LocalAccount[] {
  try {
    return JSON.parse(localStorage.getItem('qh-local-accounts') || '[]');
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: LocalAccount[]): void {
  localStorage.setItem('qh-local-accounts', JSON.stringify(accounts));
}

export function captureCurrentSnapshot(): Record<string, string> {
  const snap: Record<string, string> = {};
  USER_DATA_KEYS.forEach((key) => {
    const val = localStorage.getItem(key);
    if (val !== null) snap[key] = val;
  });
  return snap;
}

export function restoreAccountSnapshot(account: LocalAccount): void {
  USER_DATA_KEYS.forEach((key) => {
    if (account.snapshot[key] !== undefined) {
      localStorage.setItem(key, account.snapshot[key]);
    } else {
      localStorage.removeItem(key);
    }
  });
}
