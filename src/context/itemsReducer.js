// All changes to the items state go through this reducer (useReducer).
// It is a pure function, so every action is covered by unit tests.

export const initialItemsState = {
  items: [],
  status: 'idle', // idle | loading | ready | error
  error: null,
  isRefreshing: false,
  isFromCache: false, // true when we show saved data because the server is unreachable
  favorites: [],
};

export function itemsReducer(state, action) {
  switch (action.type) {
    case 'CACHE_LOADED':
      if (state.status === 'ready') return state; // fresh data already arrived
      return { ...state, items: action.items, isFromCache: action.items.length > 0 };
    case 'LOAD_START':
      return { ...state, status: state.items.length ? state.status : 'loading', error: null };
    case 'REFRESH_START':
      return { ...state, isRefreshing: true, error: null };
    case 'LOAD_SUCCESS':
      return { ...state, items: action.items, status: 'ready', error: null, isRefreshing: false, isFromCache: false };
    case 'LOAD_FAILURE':
      return {
        ...state,
        status: state.items.length ? 'ready' : 'error',
        error: action.error,
        isRefreshing: false,
      };
    case 'ITEM_ADDED':
      return { ...state, items: [action.item, ...state.items.filter((i) => i.id !== action.item.id)] };
    case 'ITEM_UPDATED':
      return {
        ...state,
        items: state.items.some((i) => i.id === action.item.id)
          ? state.items.map((i) => (i.id === action.item.id ? action.item : i))
          : [action.item, ...state.items],
      };
    case 'ITEM_REMOVED':
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.id),
        favorites: state.favorites.filter((id) => id !== action.id),
      };
    case 'FAVORITES_LOADED':
      return { ...state, favorites: action.favorites };
    case 'FAVORITE_TOGGLED':
      return {
        ...state,
        favorites: state.favorites.includes(action.id)
          ? state.favorites.filter((id) => id !== action.id)
          : [action.id, ...state.favorites],
      };
    case 'RESET':
      return initialItemsState;
    default:
      return state;
  }
}
