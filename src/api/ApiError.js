// One error type for every API problem, so screens can show friendly messages.
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = no connection / timeout
  }
}

export function friendlyMessage(error) {
  if (!(error instanceof ApiError)) return 'Something went wrong. Please try again.';
  if (error.status === 0) return 'No connection to the server. Check your internet and try again.';
  if (error.status === 404) return 'This item no longer exists.';
  if (error.status === 422) return `The server did not accept the data: ${error.message}`;
  if (error.status >= 500) return 'The server has a problem right now. Please try later.';
  return error.message;
}
