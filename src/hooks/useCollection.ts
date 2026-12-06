import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface CollectionState<T> {
  data: T[];
  loading: boolean;
  error: unknown;
}

/** Realtime abonnement op een Firestore-collectie. `path` null = niets laden. */
export function useCollection<T extends { id: string }>(path: string | null): CollectionState<T> {
  const [state, setState] = useState<CollectionState<T>>({ data: [], loading: !!path, error: null });

  useEffect(() => {
    if (!path) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    return onSnapshot(
      collection(db, path),
      (snap) => {
        setState({
          data: snap.docs.map((d) => ({ ...(d.data() as Omit<T, 'id'>), id: d.id }) as T),
          loading: false,
          error: null,
        });
      },
      (error) => setState({ data: [], loading: false, error }),
    );
  }, [path]);

  return state;
}
