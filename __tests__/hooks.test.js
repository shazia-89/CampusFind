import { act, renderHook } from '@testing-library/react-native';
import { useDebounce } from '../src/hooks/useDebounce';
import { useItemFilters } from '../src/hooks/useItemFilters';

const items = [
  { id: '1', type: 'lost', title: 'Backpack', category: 'bags', location: 'Library', status: 'open', createdAt: '1' },
  { id: '2', type: 'found', title: 'Keys', category: 'keys', location: 'Cafeteria', status: 'open', createdAt: '2' },
];

describe('custom hooks', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('useDebounce waits before updating', async () => {
    const { result, rerender } = await renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'a' },
    });
    await rerender({ value: 'ab' });
    expect(result.current).toBe('a');
    await act(() => jest.advanceTimersByTime(300));
    expect(result.current).toBe('ab');
  });

  it('useItemFilters combines type filter and debounced search', async () => {
    const { result } = await renderHook(() => useItemFilters(items));
    expect(result.current.results).toHaveLength(2);

    await act(() => result.current.setType('found'));
    expect(result.current.results.map((i) => i.id)).toEqual(['2']);

    await act(() => {
      result.current.setType('all');
      result.current.setQuery('back');
    });
    expect(result.current.isFiltered).toBe(true);
    await act(() => jest.advanceTimersByTime(300));
    expect(result.current.results.map((i) => i.id)).toEqual(['1']);

    await act(() => result.current.resetFilters());
    await act(() => jest.advanceTimersByTime(300));
    expect(result.current.results).toHaveLength(2);
  });
});
