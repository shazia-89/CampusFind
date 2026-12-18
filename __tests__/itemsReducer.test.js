import { initialItemsState, itemsReducer } from '../src/context/itemsReducer';

const a = { id: 'a', title: 'A' };
const b = { id: 'b', title: 'B' };

describe('itemsReducer', () => {
  it('goes loading -> ready', () => {
    let state = itemsReducer(initialItemsState, { type: 'LOAD_START' });
    expect(state.status).toBe('loading');
    state = itemsReducer(state, { type: 'LOAD_SUCCESS', items: [a] });
    expect(state).toMatchObject({ status: 'ready', items: [a], error: null });
  });

  it('shows the error screen only when there is no data at all', () => {
    const empty = itemsReducer(initialItemsState, { type: 'LOAD_FAILURE', error: 'offline' });
    expect(empty.status).toBe('error');
    const withCache = itemsReducer({ ...initialItemsState, items: [a] }, { type: 'LOAD_FAILURE', error: 'offline' });
    expect(withCache).toMatchObject({ status: 'ready', error: 'offline' });
  });

  it('does not let the old cache overwrite fresh data', () => {
    const fresh = itemsReducer(initialItemsState, { type: 'LOAD_SUCCESS', items: [b] });
    expect(itemsReducer(fresh, { type: 'CACHE_LOADED', items: [a] }).items).toEqual([b]);
  });

  it('adds, updates and removes items', () => {
    let state = itemsReducer({ ...initialItemsState, items: [a] }, { type: 'ITEM_ADDED', item: b });
    expect(state.items.map((i) => i.id)).toEqual(['b', 'a']);
    state = itemsReducer(state, { type: 'ITEM_UPDATED', item: { id: 'a', title: 'A2' } });
    expect(state.items[1].title).toBe('A2');
    state = itemsReducer({ ...state, favorites: ['a'] }, { type: 'ITEM_REMOVED', id: 'a' });
    expect(state.items).toEqual([b]);
    expect(state.favorites).toEqual([]);
  });

  it('toggles favorites', () => {
    let state = itemsReducer(initialItemsState, { type: 'FAVORITE_TOGGLED', id: 'a' });
    expect(state.favorites).toEqual(['a']);
    state = itemsReducer(state, { type: 'FAVORITE_TOGGLED', id: 'a' });
    expect(state.favorites).toEqual([]);
  });

  it('ignores unknown actions', () => {
    expect(itemsReducer(initialItemsState, { type: 'NOPE' })).toBe(initialItemsState);
  });
});
