import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { load, save, STORAGE_KEY, type State } from '../services/storage';

interface Store {
  state: State;
  update: (change: (s: State) => Partial<State>, requireSaved?: boolean) => Promise<boolean>;
}
const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load);
  const [failed, setFailed] = useState(false);
  const pending = useRef<Array<(s: State) => Partial<State>>>([]);
  const update = useCallback<Store['update']>((change, requireSaved = false) => {
    const commit = () => {
      // Aplicar los cambios sobre la última versión persistida, incluso desde otra pestaña.
      const base = pending.current.reduce((latest, operation) => ({ ...latest, ...operation(latest) }), load());
      const next = { ...base, ...change(base) };
      const saved = save(next);
      if (saved) pending.current = [];
      else if (!requireSaved) pending.current.push(change);
      setState(!saved && requireSaved ? base : next);
      setFailed(!saved);
      return saved;
    };
    if (navigator.locks && window.isSecureContext) return navigator.locks.request(STORAGE_KEY, commit);
    return Promise.resolve(commit());
  }, []);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setState(pending.current.reduce((latest, operation) => ({ ...latest, ...operation(latest) }), load()));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  return (
    <Context.Provider value={{ state, update }}>
      {failed && <p className="banner" role="alert">No se pudo guardar tu progreso en este dispositivo.</p>}
      {children}
    </Context.Provider>
  );
}

export const useStore = () => useContext(Context)!;
