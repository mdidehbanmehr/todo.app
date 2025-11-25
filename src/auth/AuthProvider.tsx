import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { useLoginMutation, useSignupMutation, useLogout } from '../api/hooks';
import type { AuthUser } from '../api/types';
import {
  type AuthSession,
  getStoredSession,
  setAuthSession,
} from '../utils/auth-storage';

type AuthContextValue = {
  user: AuthUser | null;
  idToken: string | null;
  isAuthenticated: boolean;
  login: ReturnType<typeof useLoginMutation>['mutateAsync'];
  signup: ReturnType<typeof useSignupMutation>['mutateAsync'];
  logout: () => void;
  isAuthReady: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authReady, { open: markReady }] = useDisclosure(false);

  useEffect(() => {
    setSession(getStoredSession());
    markReady();
  }, [markReady]);

  const logout = useLogout(() => setSession(null));

  const loginMutation = useLoginMutation(() => {
    const next = getStoredSession();
    setSession(next);
  });
  const signupMutation = useSignupMutation(() => {
    const next = getStoredSession();
    setSession(next);
  });

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      idToken: session?.idToken ?? null,
      isAuthenticated: Boolean(session?.idToken),
      login: loginMutation.mutateAsync,
      signup: signupMutation.mutateAsync,
      logout,
      isAuthReady: authReady,
    }),
    [session, loginMutation.mutateAsync, signupMutation.mutateAsync, logout, authReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const saveTokens = setAuthSession;
