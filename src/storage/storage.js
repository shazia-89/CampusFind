import AsyncStorage from '@react-native-async-storage/async-storage';

// Thin wrapper around AsyncStorage that stores JSON and never crashes the app.
// If the saved data is broken, we return the fallback value instead.

export async function loadJSON(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.warn(`[storage] could not read "${key}":`, error.message);
    return fallback;
  }
}

export async function saveJSON(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[storage] could not save "${key}":`, error.message);
    return false;
  }
}

export async function removeKeys(keys) {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.warn('[storage] could not remove keys:', error.message);
  }
}
