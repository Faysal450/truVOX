/* ==========================================================================
   truVOX — Global Application Context (Auth, State Refresh, Language, Toasts)
   Keeps all React pages synchronized with localStorage state cleanly.
   ========================================================================== */

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type TranslationKey } from '../data/translations';
import {
  getSessionUser,
  loginWithCredentials,
  logoutSession,
  registerCitizenAccount
} from '../services/authService';
import { getState, resetDemoData } from '../services/storage';
import type { Language, SessionUser, TruvoxState } from '../types/truvox';

const LANG_KEY = 'truvox_lang';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  variant: 'info' | 'success' | 'error';
}

interface AppContextValue {
  user: SessionUser | null;
  state: TruvoxState;
  lang: Language;
  toasts: ToastItem[];
  unreadCount: number;
  setLang: (next: Language) => void;
  t: (key: TranslationKey, fallback?: string) => string;
  refreshState: () => void;
  login: (email: string, password: string) => SessionUser;
  registerCitizen: (args: {
    fullName: string;
    email: string;
    mobile: string;
    address?: string;
    password: string;
  }) => SessionUser;
  logout: () => void;
  resetAllData: () => void;
  showToast: (title: string, message?: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<TruvoxState>(() => getState());
  const [user, setUser] = useState<SessionUser | null>(() => getSessionUser());
  const [lang, setLangState] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage failure
    }
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: TranslationKey, fallback?: string) => {
      return TRANSLATIONS[lang][key] || fallback || TRANSLATIONS.en[key] || key;
    },
    [lang]
  );

  const refreshState = useCallback(() => {
    setState({ ...getState() });
    setUser(getSessionUser());
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, message = '', variant: ToastItem['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const login = useCallback((email: string, password: string) => {
    const loggedIn = loginWithCredentials(email, password);
    setState({ ...getState() });
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const registerCitizen = useCallback(
    (args: { fullName: string; email: string; mobile: string; address?: string; password: string }) => {
      const created = registerCitizenAccount(args);
      setState({ ...getState() });
      setUser(created);
      return created;
    },
    []
  );

  const logout = useCallback(() => {
    logoutSession();
    setState({ ...getState() });
    setUser(null);
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = resetDemoData();
    setState({ ...fresh });
    setUser(getSessionUser());
  }, []);

  const unreadCount = user
    ? state.notifications.filter((n) => n.recipientId === user.id && !n.isRead).length
    : 0;

  return (
    <AppContext.Provider
      value={{
        user,
        state,
        lang,
        toasts,
        unreadCount,
        setLang,
        t,
        refreshState,
        login,
        registerCitizen,
        logout,
        resetAllData,
        showToast,
        dismissToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
