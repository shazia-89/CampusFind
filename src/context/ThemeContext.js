import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from '../theme/colors';
import { loadJSON, saveJSON } from '../storage/storage';
import { STORAGE_KEYS } from '../constants/config';

const ThemeContext = createContext(null);

// preference: 'system' (follow the phone), 'light' or 'dark'. Saved in AsyncStorage.
export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState('system');

  useEffect(() => {
    loadJSON(STORAGE_KEYS.THEME, 'system').then(setPreference);
  }, []);

  const value = useMemo(() => {
    const isDark = preference === 'system' ? systemScheme === 'dark' : preference === 'dark';
    return {
      preference,
      isDark,
      colors: isDark ? darkColors : lightColors,
      setPreference: (next) => {
        setPreference(next);
        saveJSON(STORAGE_KEYS.THEME, next);
      },
    };
  }, [preference, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useAppTheme must be used inside <ThemeProvider>');
  return context;
}
