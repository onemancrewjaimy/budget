import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { ALLOWED_EMAILS, HOUSEHOLD_ID, personForEmail } from '../config';
import { householdRef, migrateLegacyIncome } from '../lib/db';
import type { Deposit, Expense, FixedCost, Household, IncomeSource, Person, SavingsGoal } from '../lib/types';
import { useAuth } from './useAuth';
import { useCollection } from './useCollection';

interface HouseholdContextValue {
  household: Household | null;
  fixedCosts: FixedCost[];
  goals: SavingsGoal[];
  deposits: Deposit[];
  expenses: Expense[];
  incomes: IncomeSource[];
  loading: boolean;
  error: unknown;
  /** De ingelogde persoon */
  me: Person;
}

const HouseholdContext = createContext<HouseholdContextValue | null>(null);

const base = `households/${HOUSEHOLD_ID}`;

export function HouseholdProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [household, setHousehold] = useState<Household | null>(null);
  const [docLoading, setDocLoading] = useState(true);
  const [docError, setDocError] = useState<unknown>(null);
  const creating = useRef(false);

  useEffect(() => {
    if (!user) return;
    const ref = householdRef();
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setHousehold({
            members: Array.isArray(d.members) ? d.members : [],
            income: { jaimy: Number(d.income?.jaimy) || 0, manouk: Number(d.income?.manouk) || 0 },
            incomeMigrated: d.incomeMigrated === true,
          });
          setDocError(null);
          setDocLoading(false);
        } else if (!snap.metadata.fromCache && !creating.current) {
          // Eerste login: huishouden aanmaken.
          creating.current = true;
          setDoc(ref, {
            members: ALLOWED_EMAILS,
            income: { jaimy: 0, manouk: 0 },
            incomeMigrated: true,
            createdAt: serverTimestamp(),
          }).catch((e) => {
            creating.current = false;
            setDocError(e);
            setDocLoading(false);
          });
        }
      },
      (e) => {
        setDocError(e);
        setDocLoading(false);
      },
    );
  }, [user]);

  const enabled = !!user;
  const fixed = useCollection<FixedCost>(enabled ? `${base}/fixedCosts` : null);
  const goals = useCollection<SavingsGoal>(enabled ? `${base}/savingsGoals` : null);
  const deposits = useCollection<Deposit>(enabled ? `${base}/deposits` : null);
  const expenses = useCollection<Expense>(enabled ? `${base}/expenses` : null);
  const incomes = useCollection<IncomeSource>(enabled ? `${base}/incomes` : null);

  // V1 → V2: vast inkomen één keer omzetten naar terugkerende inkomstenbronnen.
  const migrating = useRef(false);
  useEffect(() => {
    if (!household || household.incomeMigrated || migrating.current) return;
    migrating.current = true;
    migrateLegacyIncome().catch((e) => {
      migrating.current = false;
      setDocError(e);
    });
  }, [household]);

  const value = useMemo<HouseholdContextValue>(
    () => ({
      household,
      fixedCosts: fixed.data,
      goals: goals.data,
      deposits: deposits.data,
      expenses: expenses.data,
      incomes: incomes.data,
      loading: docLoading || fixed.loading || goals.loading || deposits.loading || expenses.loading || incomes.loading,
      error: docError || fixed.error || goals.error || deposits.error || expenses.error || incomes.error || null,
      me: personForEmail(user?.email) ?? 'jaimy',
    }),
    [household, fixed, goals, deposits, expenses, incomes, docLoading, docError, user],
  );

  return <HouseholdContext.Provider value={value}>{children}</HouseholdContext.Provider>;
}

export function useHousehold(): HouseholdContextValue {
  const ctx = useContext(HouseholdContext);
  if (!ctx) throw new Error('useHousehold moet binnen HouseholdProvider gebruikt worden');
  return ctx;
}
