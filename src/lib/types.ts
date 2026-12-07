export type Person = 'jaimy' | 'manouk';
export type Payer = 'samen' | Person;

export type FixedCategory = 'wonen' | 'verzekeringen' | 'vervoer' | 'abonnementen' | 'overig';
export type ExpenseCategory = 'boodschappen' | 'vervoer' | 'uit eten & leuk' | 'overig';
export type Category = FixedCategory | ExpenseCategory;

export type Income = Record<Person, number>;

export interface Household {
  members: string[];
  /** V1: vast netto inkomen per persoon. In V2 alleen nog gebruikt voor de eenmalige overzetting. */
  income: Income;
  /** true zodra het V1-inkomen is omgezet naar inkomstenbronnen */
  incomeMigrated: boolean;
}

export type IncomeKind = 'recurring' | 'once';
export type IncomeFrequency = 'week' | 'maand' | 'kwartaal';
export type IncomeStatus = 'open' | 'betaald';

/** Een inkomstenbron: terugkerend (salaris, vaste klant) of eenmalig (factuur). */
export interface IncomeSource {
  id: string;
  person: Person;
  name: string;
  /** Bedrag zoals ingevuld; bij `vat` is dit inclusief 21% btw */
  amount: number;
  /** 21% btw apart zetten: alleen het bedrag zonder btw telt als inkomen */
  vat: boolean;
  kind: IncomeKind;
  /* Terugkerend */
  frequency?: IncomeFrequency;
  dayOfMonth?: number;
  /** `YYYY-MM` – eerste maand */
  startMonth?: string;
  active?: boolean;
  /* Eenmalig */
  /** `YYYY-MM-DD` – verwachte of ontvangen datum */
  date?: string;
  status?: IncomeStatus;
  createdAt?: number;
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
