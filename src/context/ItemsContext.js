import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { itemsApi as defaultApi } from '../api/itemsApi';
import { friendlyMessage } from '../api/ApiError';
import { initialItemsState, itemsReducer } from './itemsReducer';
import { loadJSON, saveJSON } from '../storage/storage';
import { useAuth } from './AuthContext';
import { STORAGE_KEYS } from '../constants/config';

const ItemsContext = createContext(null);

// Holds every lost/found item, favorites and loading state for the whole app.
// `api` can be replaced in tests.
export function ItemsProvider({ children, api = defaultApi }) {
  const [state, dispatch] = useReducer(itemsReducer, initialItemsState);
  const hydrated = useRef(false);
  const { user } = useAuth();
  const [savedByUser, setSavedByUser] = useState({});
  const favorites = useMemo(() => (user ? savedByUser[user.email] || [] : []), [savedByUser, user]);

  const fetchItems = useCallback(
    async ({ refresh = false } = {}) => {
      dispatch({ type: refresh ? 'REFRESH_START' : 'LOAD_START' });
      try {
        const items = await api.list();
        dispatch({ type: 'LOAD_SUCCESS', items });
      } catch (error) {
        dispatch({ type: 'LOAD_FAILURE', error: friendlyMessage(error) });
      }
    },
    [api],
  );

  // 1) show cached data instantly, 2) load fresh data from the API.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [cached, favorites] = await Promise.all([
        loadJSON(STORAGE_KEYS.ITEMS_CACHE, []),
        loadJSON(STORAGE_KEYS.FAVORITES, {}),
      ]);
      if (cancelled) return;
      dispatch({ type: 'CACHE_LOADED', items: cached });
      setSavedByUser(Array.isArray(favorites) ? {} : favorites);
      hydrated.current = true;
    })();
    fetchItems();
    return () => {
      cancelled = true;
    };
  }, [fetchItems]);

  // Keep the offline cache and favorites in sync with the state.
  useEffect(() => {
    if (state.status === 'ready') saveJSON(STORAGE_KEYS.ITEMS_CACHE, state.items);
  }, [state.items, state.status]);

  useEffect(() => {
    if (hydrated.current) saveJSON(STORAGE_KEYS.FAVORITES, savedByUser);
  }, [savedByUser]);

  const addItem = useCallback(
    async (form, user) => {
      const item = await api.create({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        locationDetails: form.locationDetails.trim(),
        verificationQuestion: form.type === 'found' ? (form.verificationQuestion ?? '').trim() : '',
        ownerName: user.name,
        ownerEmail: user.email,
        contactPhone: user.phone ?? '',
      });
      dispatch({ type: 'ITEM_ADDED', item });
      return item;
    },
    [api],
  );

  const updateItem = useCallback(
    async (id, changes) => {
      const item = await api.update(id, changes);
      dispatch({ type: 'ITEM_UPDATED', item });
      return item;
    },
    [api],
  );

  const deleteItem = useCallback(
    async (id) => {
      await api.remove(id);
      dispatch({ type: 'ITEM_REMOVED', id });
      setSavedByUser((old) =>
        Object.fromEntries(Object.entries(old).map(([email, ids]) => [email, ids.filter((x) => x !== id)])),
      );
    },
    [api],
  );

  const fetchItemById = useCallback(
    async (id) => {
      const item = await api.get(id);
      dispatch({ type: 'ITEM_UPDATED', item });
      return item;
    },
    [api],
  );

  const toggleFavorite = useCallback(
    (id) => {
      if (!user) return;
      setSavedByUser((old) => {
        const list = old[user.email] || [];
        return { ...old, [user.email]: list.includes(id) ? list.filter((x) => x !== id) : [id, ...list] };
      });
    },
    [user],
  );

  const value = useMemo(
    () => ({
      ...state,
      favorites,
      fetchItems,
      refresh: () => fetchItems({ refresh: true }),
      addItem,
      updateItem,
      deleteItem,
      fetchItemById,
      toggleFavorite,
      clearLocalState: () => {
        dispatch({ type: 'RESET' });
        setSavedByUser({});
      },
    }),
    [state, favorites, fetchItems, addItem, updateItem, deleteItem, fetchItemById, toggleFavorite],
  );

  return <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>;
}

export function useItems() {
  const context = useContext(ItemsContext);
  if (!context) throw new Error('useItems must be used inside <ItemsProvider>');
  return context;
}
