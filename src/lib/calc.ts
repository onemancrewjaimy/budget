import { CATEGORY_META, CATEGORY_ORDER, FIXED_CATEGORIES } from './categories';
import type {
  Category,
  Deposit,
  Expense,
  FixedCategory,
  FixedCost,
  Income,
  IncomeSource,
  Payer,
  Person,
  SavingsGoal,
} from './types';

export interface YearMonth {
  year: number;
  /** 0 = januari */
  month: number;
}

export type PayerFilter = 'alles' | Payer;

export const round2 = (n: number): number => Math.round(n * 100) / 100;

export function sum(values: number[]): number {
  return round2(values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0));
}

export function percentOf(part: number, whole: number): number {
  return whole > 0 ? (part / whole) * 100 : 0;
}

/* ---------- Maanden ---------- */

export function currentYearMonth(d = new Date()): YearMonth {
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function addMonths(ym: YearMonth, delta: number): YearMonth {
  const d = new Date(ym.year, ym.month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function isSameYearMonth(a: YearMonth, b: YearMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

/** `2026-12` – prefix van ISO-datums in die maand */
export function monthPrefix(ym: YearMonth): string {
  return `${ym.year}-${String(ym.month + 1).padStart(2, '0')}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/* ---------- Inkomen ---------- */

export const VAT_RATE = 0.21;

/** Bedrag dat als inkomen telt (zonder btw als die apart gezet wordt). */
export function netAmount(src: Pick<IncomeSource, 'amount' | 'vat'>): number {
  return src.vat ? round2(src.amount / (1 + VAT_RATE)) : round2(src.amount);
}

export function vatAmount(src: Pick<IncomeSource, 'amount' | 'vat'>): number {
  return src.vat ? round2(src.amount - netAmount(src)) : 0;
}

export function toYearMonthKey(ym: YearMonth): string {
  return monthPrefix(ym);
}

function ymIndex(ym: YearMonth): number {
  return ym.year * 12 + ym.month;
}

function keyIndex(key: string | undefined): number | null {
  const m = /^(\d{4})-(\d{2})/.exec(key ?? '');
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
}

/** Hoeveel een terugkerende bron in een maand oplevert (zonder btw). */
export function recurringAmountInMonth(src: IncomeSource, ym: YearMonth): number {
  if (src.kind !== 'recurring' || src.active === false) return 0;
  const start = keyIndex(src.startMonth);
  const idx = ymIndex(ym);
  if (start !== null && idx < start) return 0;
  const net = netAmount(src);
  switch (src.frequency ?? 'maand') {
    case 'week':
      return round2((net * 52) / 12);
    case 'kwartaal':
      return start === null || (idx - start) % 3 === 0 ? net : 0;
    default:
      return net;
  }
}

export function onceInMonth(sources: IncomeSource[], ym: YearMonth): IncomeSource[] {
  const prefix = monthPrefix(ym);
  return sources.filter((s) => s.kind === 'once' && s.date?.startsWith(prefix));
}

export function recurringSources(sources: IncomeSource[]): IncomeSource[] {
  return sources
    .filter((s) => s.kind === 'recurring')
    .sort((a, b) => Number(b.active !== false) - Number(a.active !== false) || (a.dayOfMonth ?? 1) - (b.dayOfMonth ?? 1));
}

export interface IncomeMonth {
  total: number;
  recurring: number;
  once: number;
  received: number;
  expected: number;
  /** Btw die apart gezet moet worden */
  vat: number;
  openInvoices: number;
  byPerson: Income;
}

/** Inkomen van een maand: terugkerende bronnen + facturen in die maand. */
export function incomeForMonth(sources: IncomeSource[], ym: YearMonth, today = new Date()): IncomeMonth {
  const byPerson: Income = { jaimy: 0, manouk: 0 };
  let recurring = 0;
  let once = 0;
  let received = 0;
  let vat = 0;
  let openInvoices = 0;
  const current = currentYearMonth(today);
  const isPast = ymIndex(ym) < ymIndex(current);
  const isCurrent = isSameYearMonth(ym, current);

  for (const src of sources) {
    if (src.kind === 'recurring') {
      const value = recurringAmountInMonth(src, ym);
      if (value <= 0) continue;
      recurring += value;
      byPerson[src.person] += value;
      if (src.vat) vat += round2(value * VAT_RATE);
      const day = effectiveDay(src.dayOfMonth ?? 1, ym.year, ym.month);
      if (isPast || (isCurrent && (src.frequency === 'week' || day <= today.getDate()))) received += value;
    }
  }
  for (const src of onceInMonth(sources, ym)) {
    const value = netAmount(src);
    once += value;
    byPerson[src.person] += value;
    vat += vatAmount(src);
    if (src.status === 'betaald') received += value;
    else openInvoices += 1;
  }
  const total = round2(recurring + once);
  return {
    total,
    recurring: round2(recurring),
    once: round2(once),
    received: round2(received),
    expected: round2(total - received),
    vat: round2(vat),
    openInvoices,
    byPerson: { jaimy: round2(byPerson.jaimy), manouk: round2(byPerson.manouk) },
  };
}

export function incomeFrequencyLabel(src: IncomeSource): string {
  const f = src.frequency ?? 'maand';
  if (f === 'week') return 'Wekelijks';
  const day = `de ${src.dayOfMonth ?? 1}e`;
  return f === 'kwartaal' ? `Per kwartaal · ${day}` : `Maandelijks · ${day}`;
}

export function totalIncome(income: Income): number {
  return sum([income.jaimy, income.manouk]);
}

/** Aandeel van ieder in het totale inkomen (50/50 als er nog geen inkomen is). */
export function incomeShares(income: Income): Record<Person, number> {
  const total = totalIncome(income);
  if (total <= 0) return { jaimy: 0.5, manouk: 0.5 };
  return { jaimy: income.jaimy / total, manouk: income.manouk / total };
}

/* ---------- Vaste lasten ---------- */

export function activeFixedCosts(costs: FixedCost[]): FixedCost[] {
  return costs.filter((c) => c.active !== false);
}

export function filterByPayer(costs: FixedCost[], filter: PayerFilter): FixedCost[] {
  return filter === 'alles' ? costs : costs.filter((c) => c.payer === filter);
}

export function fixedMonthlyTotal(costs: FixedCost[]): number {
  return sum(activeFixedCosts(costs).map((c) => c.amount));
}

function effectiveDay(day: number, year: number, month: number): number {
  return Math.min(Math.max(1, Math.round(day) || 1), daysInMonth(year, month));
}

/** Eerstvolgende afschrijfdatum (vandaag telt mee). */
export function nextDueDate(dayOfMonth: number, today: Date): Date {
  const y = today.getFullYear();
  const m = today.getMonth();
  const thisMonth = effectiveDay(dayOfMonth, y, m);
  if (thisMonth >= today.getDate()) return new Date(y, m, thisMonth);
  const next = new Date(y, m + 1, 1);
  return new Date(next.getFullYear(), next.getMonth(), effectiveDay(dayOfMonth, next.getFullYear(), next.getMonth()));
}

export function upcomingFixedCosts(
  costs: FixedCost[],
  today: Date,
  count = 4,
): { cost: FixedCost; date: Date }[] {
  return activeFixedCosts(costs)
    .map((cost) => ({ cost, date: nextDueDate(cost.dayOfMonth, today) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime() || b.cost.amount - a.cost.amount)
    .slice(0, count);
}

/** Vaste lasten die deze maand al zijn afgeschreven (dag ≤ vandaag). */
export function alreadyPaidTotal(costs: FixedCost[], today: Date): number {
  const y = today.getFullYear();
  const m = today.getMonth();
  return sum(
    activeFixedCosts(costs)
      .filter((c) => effectiveDay(c.dayOfMonth, y, m) <= today.getDate())
      .map((c) => c.amount),
  );
}

export interface FixedGroup {
  category: FixedCategory;
  items: FixedCost[];
  subtotal: number;
}

export function groupFixedByCategory(costs: FixedCost[]): FixedGroup[] {
  return FIXED_CATEGORIES.map((category) => {
    const items = costs
      .filter((c) => c.category === category)
      .sort((a, b) => Number(b.active !== false) - Number(a.active !== false) || a.dayOfMonth - b.dayOfMonth);
    return { category, items, subtotal: fixedMonthlyTotal(items) };
  }).filter((g) => g.items.length > 0);
}

/* ---------- Sparen ---------- */

export function isGoalReached(goal: SavingsGoal): boolean {
  return goal.goalAmount > 0 && goal.savedAmount >= goal.goalAmount;
}

export function goalProgress(goal: SavingsGoal): number {
  if (goal.goalAmount <= 0) return 0;
  return Math.min(1, Math.max(0, goal.savedAmount / goal.goalAmount));
}

/** Maandelijkse inleg van doelen die nog niet bereikt zijn. */
export function monthlySavingsTotal(goals: SavingsGoal[]): number {
  return sum(goals.filter((g) => !isGoalReached(g)).map((g) => g.monthlyAmount));
}

export function totalSaved(goals: SavingsGoal[]): number {
  return sum(goals.map((g) => g.savedAmount));
}

export type GoalEta =
  | { status: 'reached' }
  | { status: 'never' }
  | { status: 'date'; date: Date; months: number };

/** Berekende maand waarin het doel bereikt wordt bij de huidige maandinleg. */
export function goalEta(goal: SavingsGoal, from = new Date()): GoalEta {
  if (isGoalReached(goal)) return { status: 'reached' };
  if (goal.monthlyAmount <= 0) return { status: 'never' };
  const months = Math.ceil(round2(goal.goalAmount - goal.savedAmount) / goal.monthlyAmount);
  return { status: 'date', date: new Date(from.getFullYear(), from.getMonth() + months, 1), months };
}

/** Maandinleg verdeeld naar rato van inkomen. */
export function splitMonthlySavings(goals: SavingsGoal[], income: Income): Record<Person, number> {
  const total = monthlySavingsTotal(goals);
  const shares = incomeShares(income);
  const jaimy = round2(total * shares.jaimy);
  return { jaimy, manouk: round2(total - jaimy) };
}

/** Netto inleg per persoon in een maand (opnames tellen negatief). */
export function depositsByPerson(deposits: Deposit[], ym: YearMonth): Record<Person, number> {
  const prefix = monthPrefix(ym);
  const inMonth = deposits.filter((d) => d.date?.startsWith(prefix));
  return {
    jaimy: sum(inMonth.filter((d) => d.by === 'jaimy').map((d) => d.amount)),
    manouk: sum(inMonth.filter((d) => d.by === 'manouk').map((d) => d.amount)),
  };
}

export function sortGoals(goals: SavingsGoal[]): SavingsGoal[] {
  return [...goals].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
}

export function depositsForGoal(deposits: Deposit[], goalId: string, limit = 3): Deposit[] {
  return deposits
    .filter((d) => d.goalId === goalId)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0))
    .slice(0, limit);
}

/* ---------- Uitgaven ---------- */

export function expensesForMonth(expenses: Expense[], ym: YearMonth): Expense[] {
  const prefix = monthPrefix(ym);
  return expenses.filter((e) => e.date?.startsWith(prefix));
}

export function expensesByPerson(expenses: Expense[]): Record<Person, number> {
  return {
    jaimy: sum(expenses.filter((e) => e.by === 'jaimy').map((e) => e.amount)),
    manouk: sum(expenses.filter((e) => e.by === 'manouk').map((e) => e.amount)),
  };
}

export interface DayGroup {
  date: string;
  items: Expense[];
  total: number;
}

export function groupExpensesByDay(expenses: Expense[]): DayGroup[] {
  const map = new Map<string, Expense[]>();
  for (const e of expenses) {
    const list = map.get(e.date) ?? [];
    list.push(e);
    map.set(e.date, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, items]) => ({
      date,
      items: items.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)),
      total: sum(items.map((i) => i.amount)),
    }));
}

/* ---------- Maandoverzicht ---------- */

export interface MonthSummary {
  income: number;
  fixed: number;
  savings: number;
  spent: number;
  committed: number;
  remaining: number;
  /** 0..1 – deel van het inkomen dat vastligt of uitgegeven is */
  usedRatio: number;
}

export function monthSummary(input: {
  income: Income;
  fixedCosts: FixedCost[];
  goals: SavingsGoal[];
  expenses: Expense[];
  ym: YearMonth;
}): MonthSummary {
  const income = totalIncome(input.income);
  const fixed = fixedMonthlyTotal(input.fixedCosts);
  const savings = monthlySavingsTotal(input.goals);
  const spent = sum(expensesForMonth(input.expenses, input.ym).map((e) => e.amount));
  const committed = round2(fixed + savings + spent);
  const usedRatio = income > 0 ? Math.min(1, committed / income) : committed > 0 ? 1 : 0;
  return { income, fixed, savings, spent, committed, remaining: round2(income - committed), usedRatio };
}

export interface CategorySlice {
  key: Category;
  label: string;
  color: string;
  amount: number;
  /** 0..1 */
  share: number;
}

/** Vaste lasten + uitgaven van een maand per categorie. */
export function categoryBreakdown(fixedCosts: FixedCost[], monthExpenses: Expense[]): CategorySlice[] {
  const totals = new Map<Category, number>();
  for (const c of activeFixedCosts(fixedCosts)) totals.set(c.category, (totals.get(c.category) ?? 0) + c.amount);
  for (const e of monthExpenses) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  const total = sum([...totals.values()]);
  return CATEGORY_ORDER.filter((k) => (totals.get(k) ?? 0) > 0).map((key) => {
    const amount = round2(totals.get(key) ?? 0);
    return { key, ...CATEGORY_META[key], amount, share: total > 0 ? amount / total : 0 };
  });
}
