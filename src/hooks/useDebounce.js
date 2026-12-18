import { useEffect, useState } from 'react';

// Returns `value` only after it stopped changing for `delay` ms.
// Used for search: we do not filter the list on every single key press.
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
