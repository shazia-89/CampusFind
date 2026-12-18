import { ApiError } from './ApiError';
import { REQUEST_TIMEOUT_MS } from '../constants/config';

// Real network transport, based on fetch().
// Adds a timeout (AbortController) and turns every failure into an ApiError.
export function createHttpTransport(baseUrl, { timeoutMs = REQUEST_TIMEOUT_MS, fetchImpl = fetch } = {}) {
  return async function request(method, path, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (error) {
      const timedOut = error?.name === 'AbortError';
      throw new ApiError(timedOut ? 'The request timed out.' : 'Network request failed.', 0);
    } finally {
      clearTimeout(timer);
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null; // empty or non-JSON body
    }
    if (!response.ok) {
      throw new ApiError(data?.error ?? `Request failed (${response.status})`, response.status);
    }
    return data;
  };
}
