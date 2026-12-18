// Small date helpers without extra libraries.

export function toDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysAgo(days, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() - days);
  return toDateString(date);
}

// "today", "yesterday", "3 days ago", or "12 Nov 2026".
export function formatRelativeDay(dateString, now = new Date()) {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const diffDays = Math.round((start - date) / 86400000);
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
