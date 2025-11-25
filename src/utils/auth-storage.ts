import type { AuthUser } from '../api/types';

const ID_TOKEN_KEY = 'todoapp_idToken';
const REFRESH_TOKEN_KEY = 'todoapp_refreshToken';
const USER_KEY = 'todoapp_user';

export type AuthSession = {
  user: AuthUser;
  idToken: string;
  refreshToken?: string | null;
};

export const getStoredSession = (): AuthSession | null => {
  const idToken = localStorage.getItem(ID_TOKEN_KEY);
  const userRaw = localStorage.getItem(USER_KEY);
  if (!idToken || !userRaw) return null;
  try {
    const user = JSON.parse(userRaw) as AuthUser;
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    return { user, idToken, refreshToken };
  } catch {
    return null;
  }
};

export const setAuthSession = (session: AuthSession) => {
  localStorage.setItem(ID_TOKEN_KEY, session.idToken);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  if (session.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(ID_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getIdToken = () => localStorage.getItem(ID_TOKEN_KEY);
