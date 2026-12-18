// App-wide settings.
// EXPO_PUBLIC_API_URL is read from the environment (for example from a .env file).
// When it is empty the app uses the built-in demo server (works offline, no setup).
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

export const REQUEST_TIMEOUT_MS = 8000;

export const STORAGE_KEYS = {
  USER: 'campusfind/user',
  ONBOARDED: 'campusfind/onboarded',
  ITEMS_CACHE: 'campusfind/items-cache',
  FAVORITES: 'campusfind/favorites',
  THEME: 'campusfind/theme',
  MOCK_DB: 'campusfind/mock-db',
};

// Students sign in with a university e-mail. Change this for another campus.
export const ALLOWED_EMAIL_DOMAINS = ['almau.edu.kz'];
