import AsyncStorage from '@react-native-async-storage/async-storage';
import { handleRequest } from '../src/api/router';
import { createSeedItems } from '../src/api/seed';
import { createHttpTransport } from '../src/api/httpTransport';
import { configureMockServer, mockTransport } from '../src/api/mockTransport';
import { createItemsApi } from '../src/api/itemsApi';
import { ApiError, friendlyMessage } from '../src/api/ApiError';

const newItem = {
  type: 'found',
  title: 'Umbrella',
  category: 'other',
  location: 'Library',
  date: '2026-12-17',
  ownerName: 'Dias',
  ownerEmail: 'dias@almau.edu.kz',
};

describe('router (shared REST logic)', () => {
  const db = createSeedItems(new Date(2026, 11, 17));

  it('lists and filters items', () => {
    expect(handleRequest(db, 'GET', '/items').body).toHaveLength(db.length);
    const lost = handleRequest(db, 'GET', '/items?type=lost').body;
    expect(lost.every((i) => i.type === 'lost')).toBe(true);
    expect(handleRequest(db, 'GET', '/items?q=airpods').body).toHaveLength(1);
  });

  it('creates an item without changing the old db', () => {
    const result = handleRequest(db, 'POST', '/items', newItem);
    expect(result.status).toBe(201);
    expect(result.db).toHaveLength(db.length + 1);
    expect(db).toHaveLength(20);
    expect(result.body).toMatchObject({ title: 'Umbrella', status: 'open' });
  });

  it('validates input on the server side too', () => {
    expect(handleRequest(db, 'POST', '/items', { ...newItem, title: 'x' }).status).toBe(422);
    expect(handleRequest(db, 'PATCH', '/items/seed_1', { status: 'lost-forever' }).status).toBe(422);
  });

  it('updates, gets and deletes', () => {
    const patched = handleRequest(db, 'PATCH', '/items/seed_1', { status: 'resolved', ownerEmail: 'hacker@x.kz' });
    expect(patched.body.status).toBe('resolved');
    expect(patched.body.ownerEmail).toBe(db[0].ownerEmail); // owner cannot be changed
    expect(handleRequest(patched.db, 'GET', '/items/seed_1').body.status).toBe('resolved');
    const deleted = handleRequest(db, 'DELETE', '/items/seed_1');
    expect(deleted.db.find((i) => i.id === 'seed_1')).toBeUndefined();
  });

  it('records a status timeline', () => {
    const created = handleRequest(db, 'POST', '/items', newItem);
    expect(created.body.history.map((h) => h.status)).toEqual(['open']);
    const resolved = handleRequest(created.db, 'PATCH', `/items/${created.body.id}`, { status: 'resolved' });
    const reopened = handleRequest(resolved.db, 'PATCH', `/items/${created.body.id}`, { status: 'open' });
    expect(reopened.body.history.map((h) => h.status)).toEqual(['open', 'resolved', 'open']);
    const renamed = handleRequest(created.db, 'PATCH', `/items/${created.body.id}`, { title: 'Big umbrella' });
    expect(renamed.body.history).toHaveLength(1); // no status change -> no new step
  });

  it('returns 404 for unknown items and routes', () => {
    expect(handleRequest(db, 'GET', '/items/nope').status).toBe(404);
    expect(handleRequest(db, 'GET', '/users').status).toBe(404);
  });
});

describe('httpTransport (real fetch client)', () => {
  const jsonResponse = (status, body) => ({ ok: status < 400, status, json: () => Promise.resolve(body) });

  it('sends JSON and returns data', async () => {
    const fetchImpl = jest.fn(() => Promise.resolve(jsonResponse(201, { id: '1' })));
    const api = createItemsApi(createHttpTransport('http://api.test', { fetchImpl }));
    await expect(api.create({ title: 'A' })).resolves.toEqual({ id: '1' });
    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe('http://api.test/items');
    expect(options).toMatchObject({ method: 'POST', body: JSON.stringify({ title: 'A' }) });
  });

  it('turns HTTP errors into ApiError with the status', async () => {
    const fetchImpl = () => Promise.resolve(jsonResponse(404, { error: 'Item not found' }));
    const request = createHttpTransport('http://api.test', { fetchImpl });
    await expect(request('GET', '/items/x')).rejects.toMatchObject({ name: 'ApiError', status: 404 });
  });

  it('turns network failures and timeouts into status 0', async () => {
    const offline = createHttpTransport('http://api.test', { fetchImpl: () => Promise.reject(new TypeError('fail')) });
    await expect(offline('GET', '/items')).rejects.toMatchObject({ status: 0 });

    const hanging = (url, { signal }) =>
      new Promise((resolve, reject) =>
        signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))),
      );
    const slow = createHttpTransport('http://api.test', { fetchImpl: hanging, timeoutMs: 20 });
    await expect(slow('GET', '/items')).rejects.toThrow('timed out');
  });

  it('builds friendly messages', () => {
    expect(friendlyMessage(new ApiError('x', 0))).toMatch(/No connection/);
    expect(friendlyMessage(new ApiError('x', 500))).toMatch(/server/);
    expect(friendlyMessage(new Error('boom'))).toMatch(/Something went wrong/);
  });
});

describe('mockTransport (built-in demo server)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    configureMockServer({ minDelay: 0, maxDelay: 0, failureRate: 0 });
  });

  it('seeds data and keeps created items in AsyncStorage', async () => {
    const api = createItemsApi(mockTransport);
    expect(await api.list()).toHaveLength(20);
    const created = await api.create(newItem);
    expect(await api.get(created.id)).toMatchObject({ title: 'Umbrella' });
    expect(await api.list()).toHaveLength(21);
  });

  it('can simulate a bad connection', async () => {
    configureMockServer({ failureRate: 1 });
    await expect(mockTransport('GET', '/items')).rejects.toMatchObject({ status: 0 });
  });
});
