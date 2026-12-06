export type Person = 'jaimy' | 'manouk';
export type Payer = 'samen' | Person;

export type FixedCategory = 'wonen' | 'verzekeringen' | 'vervoer' | 'abonnementen' | 'overig';
export type ExpenseCategory = 'boodschappen' | 'vervoer' | 'uit eten & leuk' | 'overig';
export type Category = FixedCategory | ExpenseCategory;

export type Income = Record<Person, number>;

export interface Household {
  members: string[];
  income: Income;
}

export interface FixedCost {
  id: string;
  name: string;
  amount: number;
  category: FixedCategory;
  dayOfMonth: number;
  payer: Payer;
  active: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  goalAmount: number;
  savedAmount: number;
  monthlyAmount: number;
  color: string;
  createdAt: number;
}

export interface Deposit {
  id: string;
  goalId: string;
  /** Positief = inleg, negatief = opname */
  amount: number;
  by: Person;
  /** YYYY-MM-DD */
  date: string;
  createdAt?: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  by: Person;
  /** YYYY-MM-DD */
  date: string;
  createdAt?: number;
}

export type WithoutId<T> = Omit<T, 'id'>;
