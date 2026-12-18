import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, removeKeys, saveJSON } from '../storage/storage';
import { registerLocalAccount, loginLocalAccount, updateStoredProfile } from '../api/localAccounts';
import { STORAGE_KEYS } from '../constants/config';

const AuthContext = createContext(null);

// Simple local "account": the student's name, e-mail and phone are saved on the device.
// (A real product would add a backend login; the course scope is local storage.)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    Promise.all([loadJSON(STORAGE_KEYS.USER), loadJSON(STORAGE_KEYS.ONBOARDED, false)]).then(([saved, onboarded]) => {
      setUser(saved);
      setHasOnboarded(Boolean(onboarded || saved));
      setIsRestoring(false);
    });
  }, []);

  const signIn = useCallback(async ({ name, email, phone, demoRole }) => {
    const profile = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone ?? '').trim(),
      role: demoRole === 'admin' ? 'admin' : 'student',
      joinedAt: new Date().toISOString(),
    };
    await saveJSON(STORAGE_KEYS.USER, profile);
    setUser(profile);
  }, []);

  const register = useCallback(async (form) => {
    const profile = await registerLocalAccount(form);
    await saveJSON(STORAGE_KEYS.USER, profile);
    setUser(profile);
  }, []);
  const login = useCallback(async (email, password) => {
    const profile = await loginLocalAccount(email, password);
    await saveJSON(STORAGE_KEYS.USER, profile);
    setUser(profile);
  }, []);
  const updateProfile = useCallback(async (changes) => {
    setUser((current) => {
      const next = { ...current, ...changes };
      saveJSON(STORAGE_KEYS.USER, next);
      updateStoredProfile(next);
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasOnboarded(true);
    saveJSON(STORAGE_KEYS.ONBOARDED, true);
  }, []);

  const signOut = useCallback(async () => {
    await removeKeys([STORAGE_KEYS.USER]);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isRestoring, hasOnboarded, completeOnboarding, signIn, register, login, signOut, updateProfile }),
    [user, isRestoring, hasOnboarded, completeOnboarding, signIn, register, login, signOut, updateProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
