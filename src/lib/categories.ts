import type { Category, ExpenseCategory, FixedCategory, Payer } from './types';

export const FIXED_CATEGORIES: FixedCategory[] = ['wonen', 'verzekeringen', 'vervoer', 'abonnementen', 'overig'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['boodschappen', 'vervoer', 'uit eten & leuk', 'overig'];

export const CATEGORY_META: Record<Category, { label: string; color: string }> = {
  wonen: { label: 'Wonen', color: '#2F5D4A' },
  verzekeringen: { label: 'Verzekeringen', color: '#D8C7A6' },
  vervoer: { label: 'Vervoer', color: '#A9C3B0' },
  abonnementen: { label: 'Abonnementen', color: '#8BA3C7' },
  overig: { label: 'Overig', color: '#C9BFB2' },
  boodschappen: { label: 'Boodschappen', color: '#E9A178' },
  'uit eten & leuk': { label: 'Uit eten & leuk', color: '#C9BFB2' },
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

export const GOAL_COLORS = ['#2F5D4A', '#E9A178', '#A9C3B0', '#8BA3C7', '#D8C7A6', '#C9BFB2'];
