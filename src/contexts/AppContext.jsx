import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, userService } from '../lib/firebase.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser]               = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setThemeState]        = useState(() => localStorage.getItem('theme') || 'light');
  const [toasts, setToasts]           = useState([]);

  useEffect(() => {
    const unsub = authService.onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        let profile = await userService.getProfile(firebaseUser.uid);
        if (!profile) {
          await userService.createProfile(firebaseUser.uid, {
            displayName: firebaseUser.displayName || 'User',
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL || '',
            role: 'user',
          });
          profile = await userService.getProfile(firebaseUser.uid);
        }
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme    = useCallback(() => setThemeState(p => p === 'light' ? 'dark' : 'light'), []);
  const showToast      = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);
  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const p = await userService.getProfile(user.uid);
    setUserProfile(p);
  }, [user]);
  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null); setUserProfile(null);
  }, []);

  const isAdmin      = userProfile?.role === 'admin';
  const isStoreOwner = userProfile?.role === 'store_owner' || isAdmin;

  return (
    <AppContext.Provider value={{
      user, userProfile, authLoading, theme,
      toasts, isAdmin, isStoreOwner,
      toggleTheme, showToast, logout, refreshProfile,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};
