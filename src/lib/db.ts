import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { HOUSEHOLD_ID } from '../config';
import { round2 } from './calc';
import { AppError } from './errors';
import { db } from './firebase';
import { formatEuro, todayISO } from './format';
import type { Expense, FixedCost, Income, Person, SavingsGoal, WithoutId } from './types';

export const householdRef = () => doc(db, 'households', HOUSEHOLD_ID);
const col = (name: string) => collection(db, 'households', HOUSEHOLD_ID, name);

/* ---------- Huishouden ---------- */

export async function updateIncome(income: Income): Promise<void> {
  await setDoc(householdRef(), { income: { jaimy: round2(income.jaimy), manouk: round2(income.manouk) } }, { merge: true });
}

/* ---------- Vaste lasten ---------- */

export async function saveFixedCost(id: string | null, data: WithoutId<FixedCost>): Promise<void> {
  const clean = { ...data, amount: round2(data.amount) };
  if (id) await setDoc(doc(col('fixedCosts'), id), clean);
  else await addDoc(col('fixedCosts'), clean);
}

export async function deleteFixedCost(id: string): Promise<void> {
  await deleteDoc(doc(col('fixedCosts'), id));
}

/* ---------- Spaardoelen ---------- */

type GoalInput = Omit<SavingsGoal, 'id' | 'createdAt'>;

export async function saveGoal(id: string | null, data: GoalInput): Promise<void> {
  const clean = {
    ...data,
    goalAmount: round2(data.goalAmount),
    savedAmount: round2(data.savedAmount),
    monthlyAmount: round2(data.monthlyAmount),
  };
  if (id) await updateDoc(doc(col('savingsGoals'), id), clean);
  else await addDoc(col('savingsGoals'), { ...clean, createdAt: Date.now() });
}

/** Verwijdert het doel en alle bijbehorende stortingen. */
export async function deleteGoal(id: string): Promise<void> {
  const deposits = await getDocs(query(col('deposits'), where('goalId', '==', id)));
  const batch = writeBatch(db);
  deposits.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(col('savingsGoals'), id));
  await batch.commit();
}

/** Inleggen (`in`) of opnemen (`out`) – deposit + savedAmount in één transactie. */
export async function moveMoney(goalId: string, amount: number, by: Person, direction: 'in' | 'out'): Promise<void> {
  const value = round2(amount);
  if (!(value > 0)) throw new AppError('Vul een bedrag groter dan € 0 in.');
  const goalRef = doc(col('savingsGoals'), goalId);
  const depositRef = doc(col('deposits'));
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(goalRef);
    if (!snap.exists()) throw new AppError('Dit spaardoel bestaat niet meer.');
    const saved = Number(snap.data().savedAmount) || 0;
    if (direction === 'out' && value > saved) {
      throw new AppError(`Je kunt maximaal ${formatEuro(saved)} opnemen.`);
    }
    const signed = direction === 'in' ? value : -value;
    tx.update(goalRef, { savedAmount: round2(saved + signed) });
    tx.set(depositRef, { goalId, amount: signed, by, date: todayISO(), createdAt: Date.now() });
  });
}

/* ---------- Uitgaven ---------- */

export async function saveExpense(id: string | null, data: WithoutId<Expense>): Promise<void> {
  const clean = { ...data, amount: round2(data.amount) };
  if (id) await setDoc(doc(col('expenses'), id), clean);
  else await addDoc(col('expenses'), { ...clean, createdAt: Date.now() });
}

export async function deleteExpense(id: string): Promise<void> {
  await deleteDoc(doc(col('expenses'), id));
}
