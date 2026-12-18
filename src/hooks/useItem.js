import { useCallback, useEffect, useState } from 'react';
import { useItems } from '../context/ItemsContext';
import { friendlyMessage } from '../api/ApiError';

// Gets one item for the Details screen.
// Shows the version we already have at once, then asks the API for the latest version.
export function useItem(id) {
  const { items, fetchItemById } = useItems();
  const item = items.find((i) => i.id === id) ?? null;
  const [isLoading, setIsLoading] = useState(!item);
  const [error, setError] = useState(null);

  const request = useCallback(
    () =>
      fetchItemById(id)
        .then(() => setError(null))
        .catch((e) => setError(friendlyMessage(e)))
        .finally(() => setIsLoading(false)),
    [id, fetchItemById],
  );

  useEffect(() => {
    request();
  }, [request]);

  // "Try again" button: show the spinner, then request again.
  const reload = useCallback(() => {
    setIsLoading(true);
    return request();
  }, [request]);

  return { item, isLoading, error, reload };
}
