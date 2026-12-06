import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useHousehold } from '../hooks/useHousehold';
import { ExpenseSheet } from './ExpenseSheet';

const QuickAddContext = createContext<{ openQuickAdd: () => void }>({ openQuickAdd: () => {} });

/** Snel een uitgave toevoegen vanaf elke pagina (de + in de tabbalk). */
export function QuickAddProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { me } = useHousehold();
  const value = useMemo(() => ({ openQuickAdd: () => setOpen(true) }), []);
  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <ExpenseSheet open={open} onClose={() => setOpen(false)} expense={null} me={me} />
    </QuickAddContext.Provider>
  );
}

export function useQuickAdd() {
  return useContext(QuickAddContext);
}
