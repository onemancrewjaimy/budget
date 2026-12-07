import type { Person } from './lib/types';

/**
 * Vervang deze placeholders door jullie echte e-mailadressen (in kleine letters).
 * Let op: zet dezelfde adressen ook in `firestore.rules`.
 */
export const JAIMY_EMAIL = 'producedbyjaimy@gmail.com';
export const MANOUK_EMAIL = 'manoukuittenbogaard@gmail.com';

export const ALLOWED_EMAILS = [JAIMY_EMAIL, MANOUK_EMAIL].map((e) => e.toLowerCase());

export const HOUSEHOLD_ID = 'ons-potje';

export const PEOPLE: Record<Person, { name: string; initial: string; color: string; textColor: string }> = {
  jaimy: { name: 'Jaimy', initial: 'J', color: '#F2611D', textColor: '#141517' },
  manouk: { name: 'Manouk', initial: 'M', color: '#F4D9BF', textColor: '#141517' },
};

export const PERSONS: Person[] = ['jaimy', 'manouk'];

export function isAllowedEmail(email: string | null | undefined): boolean {
  return !!email && ALLOWED_EMAILS.includes(email.toLowerCase());
}

export function personForEmail(email: string | null | undefined): Person | null {
  if (!email) return null;
  const e = email.toLowerCase();
  if (e === JAIMY_EMAIL.toLowerCase()) return 'jaimy';
  if (e === MANOUK_EMAIL.toLowerCase()) return 'manouk';
  return null;
}
