import { ApiError } from './ApiError';
import { handleRequest } from './router';
import { createSeedItems } from './seed';
import { loadJSON, saveJSON } from '../storage/storage';
import { STORAGE_KEYS } from '../constants/config';

// Built-in demo server. It lives inside the app, keeps its "database" in AsyncStorage
// and waits a little before answering, so loading spinners are visible like on a real network.
// `failureRate` lets you simulate a bad connection (Profile > Developer options).

const settings = { minDelay: 250, maxDelay: 650, failureRate: 0 };

export function configureMockServer(next) {
  Object.assign(settings, next);
}

export function getMockServerSettings() {
  return { ...settings };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function resetMockDatabase() {
  await saveJSON(STORAGE_KEYS.MOCK_DB, createSeedItems());
}

export async function mockTransport(method, path, body) {
  const { minDelay, maxDelay, failureRate } = settings;
  if (maxDelay > 0) await wait(minDelay + Math.random() * (maxDelay - minDelay));
  if (failureRate > 0 && Math.random() < failureRate) {
    throw new ApiError('Network request failed (simulated).', 0);
  }

  const stored = await loadJSON(STORAGE_KEYS.MOCK_DB);
  const db = stored ?? createSeedItems();
  const result = handleRequest(db, method, path, body);
  if (!stored || result.db !== db) await saveJSON(STORAGE_KEYS.MOCK_DB, result.db);

  if (result.status >= 400) throw new ApiError(result.body.error, result.status);
  return result.body;
}
