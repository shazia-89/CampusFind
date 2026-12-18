// Pure function: takes all items + filters, returns what the Browse screen shows.
// It does not change the original array, so it is easy to test.
export const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'az', label: 'A–Z' },
];

const SORTERS = {
  newest: (a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  oldest: (a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''),
  az: (a, b) => a.title.localeCompare(b.title),
};

export function filterItems(
  items,
  {
    query = '',
    type = 'all',
    category = 'all',
    showResolved = false,
    sort = 'newest',
    location = 'all',
    dateFilter = 'all',
  } = {},
) {
  const q = query.trim().toLowerCase();
  return items
    .filter((item) => (type === 'all' ? true : item.type === type))
    .filter((item) => (category === 'all' ? true : item.category === category))
    .filter(
      (item) =>
        dateFilter === 'all' ||
        (dateFilter === '7days' && Date.parse(item.date) >= Date.now() - 7 * 86400000) ||
        (dateFilter === '30days' && Date.parse(item.date) >= Date.now() - 30 * 86400000),
    )
    .filter((item) => location === 'all' || item.location === location)
    .filter((item) => (showResolved ? true : item.status !== 'resolved'))
    .filter((item) => {
      if (!q) return true;
      return [item.title, item.description, item.location, item.locationDetails]
        .filter(Boolean)
        .some((text) => text.toLowerCase().includes(q));
    })
    .sort(SORTERS[sort] ?? SORTERS.newest);
}

export function countByStatus(items) {
  return items.reduce(
    (acc, item) => {
      acc[item.status] = (acc[item.status] ?? 0) + 1;
      return acc;
    },
    { open: 0, resolved: 0 },
  );
}
