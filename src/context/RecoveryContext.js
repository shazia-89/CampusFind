import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { loadJSON, saveJSON } from '../storage/storage';
import { initialRecovery, recoveryReducer, rankMatches } from '../utils/recovery';
import { useAuth } from './AuthContext';
import { useItems } from './ItemsContext';
const KEY = 'campusfind/recovery-v2';
const RecoveryContext = createContext(null);
export function RecoveryProvider({ children }) {
  const [state, dispatch] = useReducer(recoveryReducer, initialRecovery);
  const [ready, setReady] = useState(false);
  const { user } = useAuth();
  const { items } = useItems();
  useEffect(() => {
    let active = true;
    loadJSON(KEY, initialRecovery).then((value) => {
      if (active) {
        dispatch({ type: 'hydrate', value });
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (ready) saveJSON(KEY, state);
  }, [state, ready]);
  useEffect(() => {
    if (!ready || !user) return;
    const matches = items
      .filter((i) => i.ownerEmail === user.email)
      .flatMap((i) =>
        rankMatches(i, items)
          .filter((m) => m.score >= 65 && m.item.ownerEmail !== user.email)
          .map((m) => ({
            id: 'match_' + i.id + '_' + m.item.id,
            email: user.email,
            text: 'Possible match: ' + m.item.title + ' (' + m.score + '%)',
            itemId: m.item.id,
            at: new Date().toISOString(),
            read: false,
          })),
      );
    if (matches.length) dispatch({ type: 'matchNotices', matches });
  }, [items, user, ready]);
  const value = useMemo(
    () => ({
      ...state,
      ready,
      send: (action) =>
        dispatch({
          actor: user?.email,
          at: new Date().toISOString(),
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          ...action,
          admin: user?.role === 'admin',
        }),
    }),
    [state, user, ready],
  );
  return <RecoveryContext.Provider value={value}>{children}</RecoveryContext.Provider>;
}
export function useRecovery() {
  return useContext(RecoveryContext);
}
