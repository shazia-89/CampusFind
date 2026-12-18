import { useMemo, useState } from 'react';
import { useDebounce } from './useDebounce';
import { SORT_OPTIONS, filterItems } from '../utils/filterItems';

// Custom hook: keeps search text + filters and returns the filtered list.
// useMemo means we only filter again when the items or the filters change.
export function useItemFilters(items) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [location, setLocation] = useState('all');
  const [showResolved, setShowResolved] = useState(false);
  const [sort, setSort] = useState('newest');
  const debouncedQuery = useDebounce(query, 250);

  const results = useMemo(
    () => filterItems(items, { query: debouncedQuery, type, category, showResolved, location, sort, dateFilter }),
    [items, debouncedQuery, type, category, showResolved, location, sort, dateFilter],
  );

  const isFiltered =
    Boolean(query.trim()) ||
    type !== 'all' ||
    category !== 'all' ||
    location !== 'all' ||
    sort !== 'newest' ||
    showResolved ||
    dateFilter !== 'all';

  // Tap the sort button: Newest -> Oldest -> A–Z -> Newest ...
  const nextSort = () => {
    const index = SORT_OPTIONS.findIndex((o) => o.id === sort);
    setSort(SORT_OPTIONS[(index + 1) % SORT_OPTIONS.length].id);
  };
  const sortLabel = SORT_OPTIONS.find((o) => o.id === sort).label;

  const resetFilters = () => {
    setQuery('');
    setType('all');
    setCategory('all');
    setDateFilter('all');
    setLocation('all');
    setSort('newest');
    setShowResolved(false);
  };

  return {
    dateFilter,
    setDateFilter,
    location,
    setLocation,
    query,
    setQuery,
    type,
    setType,
    category,
    setCategory,
    showResolved,
    setShowResolved,
    sort,
    setSort,
    nextSort,
    sortLabel,
    results,
    isFiltered,
    resetFilters,
  };
}
