import { API_URL } from '../constants/config';
import { createHttpTransport } from './httpTransport';
import { mockTransport } from './mockTransport';

// The API client. Screens and context call these functions and never call fetch() directly.
// A "transport" is any function (method, path, body) => Promise<data>.
export function createItemsApi(transport) {
  return {
    list: () => transport('GET', '/items'),
    get: (id) => transport('GET', `/items/${encodeURIComponent(id)}`),
    create: (item) => transport('POST', '/items', item),
    update: (id, changes) => transport('PATCH', `/items/${encodeURIComponent(id)}`, changes),
    remove: (id) => transport('DELETE', `/items/${encodeURIComponent(id)}`),
  };
}

export const isUsingDemoServer = !API_URL;

export const itemsApi = createItemsApi(API_URL ? createHttpTransport(API_URL) : mockTransport);
