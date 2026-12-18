import { countByStatus, filterItems } from '../src/utils/filterItems';
import { formatRelativeDay, toDateString } from '../src/utils/date';
import { getColumnCount } from '../src/hooks/useResponsiveColumns';

const items = [
  {
    id: '1',
    type: 'lost',
    title: 'Grey backpack',
    category: 'bags',
    location: 'Library',
    status: 'open',
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: '2',
    type: 'found',
    title: 'Car keys',
    category: 'keys',
    location: 'Parking lot',
    status: 'open',
    createdAt: '2026-12-03T10:00:00Z',
  },
  {
    id: '3',
    type: 'found',
    title: 'Water bottle',
    category: 'other',
    location: 'Library',
    status: 'resolved',
    createdAt: '2026-12-02T10:00:00Z',
  },
];

describe('filterItems', () => {
  it('hides returned items and sorts newest first by default', () => {
    expect(filterItems(items).map((i) => i.id)).toEqual(['2', '1']);
  });

  it('filters by type and category', () => {
    expect(filterItems(items, { type: 'lost' }).map((i) => i.id)).toEqual(['1']);
    expect(filterItems(items, { category: 'keys' }).map((i) => i.id)).toEqual(['2']);
  });

  it('searches title and location, ignoring case', () => {
    expect(filterItems(items, { query: 'LIBRARY', showResolved: true }).map((i) => i.id)).toEqual(['3', '1']);
    expect(filterItems(items, { query: 'umbrella' })).toEqual([]);
  });

  it('does not change the original array', () => {
    const copy = [...items];
    filterItems(items, { query: 'keys' });
    expect(items).toEqual(copy);
  });

  it('sorts oldest first and alphabetically', () => {
    expect(filterItems(items, { sort: 'oldest' }).map((i) => i.id)).toEqual(['1', '2']);
    expect(filterItems(items, { sort: 'az', showResolved: true }).map((i) => i.title)).toEqual([
      'Car keys',
      'Grey backpack',
      'Water bottle',
    ]);
  });

  it('counts open and resolved items', () => {
    expect(countByStatus(items)).toEqual({ open: 2, resolved: 1 });
  });
});

describe('date helpers', () => {
  const now = new Date(2026, 11, 17, 15, 0);
  it('formats days relative to today', () => {
    expect(formatRelativeDay('2026-12-17', now)).toBe('today');
    expect(formatRelativeDay('2026-12-16', now)).toBe('yesterday');
    expect(formatRelativeDay('2026-12-14', now)).toBe('3 days ago');
    expect(formatRelativeDay('2026-11-02', now)).toBe('2 Nov 2026');
  });
  it('builds YYYY-MM-DD strings', () => {
    expect(toDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('responsive columns', () => {
  it('uses more columns on wider screens', () => {
    expect(getColumnCount(390)).toBe(1);
    expect(getColumnCount(820)).toBe(2);
    expect(getColumnCount(1280)).toBe(3);
  });
});
