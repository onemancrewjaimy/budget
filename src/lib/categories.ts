import type { Category, ExpenseCategory, FixedCategory, Payer } from './types';

export const FIXED_CATEGORIES: FixedCategory[] = ['wonen', 'verzekeringen', 'vervoer', 'abonnementen', 'overig'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['boodschappen', 'vervoer', 'uit eten & leuk', 'overig'];

export const CATEGORY_META: Record<Category, { label: string; color: string }> = {
  wonen: { label: 'Wonen', color: '#F2611D' },
  verzekeringen: { label: 'Verzekeringen', color: '#F4D9BF' },
  vervoer: { label: 'Vervoer', color: '#8FD19E' },
  abonnementen: { label: 'Abonnementen', color: '#7FA7D9' },
  overig: { label: 'Overig', color: '#8E8A84' },
  boodschappen: { label: 'Boodschappen', color: '#FFB089' },
  'uit eten & leuk': { label: 'Uit eten & leuk', color: '#C98BD9' },
};

/** Volgorde in grafieken en legenda's */
export const CATEGORY_ORDER: Category[] = [
  'wonen',
  'boodschappen',
  'vervoer',
  'verzekeringen',
  'abonnementen',
  'uit eten & leuk',
  'overig',
];

export const PAYER_LABEL: Record<Payer, string> = {
  samen: 'Samen',
  jaimy: 'Jaimy',
  manouk: 'Manouk',
};

export const GOAL_COLORS = ['#F2611D', '#F4D9BF', '#FFB089', '#7FA7D9', '#8FD19E', '#C98BD9'];

/** Kleuren uit V1 (licht thema) omzetten naar de V2-tegenhanger. */
const LEGACY_GOAL_COLORS: Record<string, string> = {
  '#2F5D4A': '#F2611D',
  '#E9A178': '#FFB089',
  '#A9C3B0': '#8FD19E',
  '#8BA3C7': '#7FA7D9',
  '#D8C7A6': '#F4D9BF',
  '#C9BFB2': '#C98BD9',
};

export function goalColor(color: string | undefined): string {
  if (!color) return GOAL_COLORS[0];
  return LEGACY_GOAL_COLORS[color.toUpperCase()] ?? color;
}
