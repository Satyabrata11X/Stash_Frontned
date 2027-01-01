import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { setUnauthorizedHandler } from '../services/api';
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
  setStoredToken,
  setStoredUser,
} from '../utils/authStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = getStoredToken();
    if (stored && !isTokenExpired(stored)) {
      return stored;
    }
    if (stored) {
      clearStoredAuth();
    }
    return null;
  });
  const [user, setUser] = useState(() => {
    const storedToken = getStoredToken();
    if (storedToken && !isTokenExpired(storedToken)) {
      return getStoredUser();
    }
    return null;
  });
  const [initializing, setInitializing] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  const logout = useCallback((notice = '') => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
    setSessionNotice(notice);
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  // Wire Axios 401/expired handler into auth state
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      logout(message || 'Your session has expired. Please log in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Verify active token against GET /api/v1/users/me on boot
  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      const storedToken = getStoredToken();
      if (!storedToken || isTokenExpired(storedToken)) {
        clearStoredAuth();
        if (active) {
          setToken(null);
          setUser(null);
          setInitializing(false);
        }
        return;
      }

      try {
        const profile = await userService.getMyProfile();
        if (active) {
          setToken(storedToken);
          setUser(profile);
          setStoredUser(profile);
        }
      } catch (error) {
        const status = error?.response?.status;
        if (active) {
          if (status === 401 || status === 403 || status === 404) {
            clearStoredAuth();
            setToken(null);
            setUser(null);
          }
          // For transient network errors, preserve the unexpired token & cached user summary
          // so the UI can show a proper connection error instead of unexpectedly logging out.
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    }

    bootstrapSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const response = await authService.login({ email, password });
    const accessToken = response.accessToken;
    const summary = {
      id: response.userId,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      role: response.role,
      active: true,
    };
    setStoredToken(accessToken);
    setStoredUser(summary);
    setToken(accessToken);
    setUser(summary);
    setSessionNotice('');

    // Hydrate full profile (including createdAt / active flag)
    try {
      const profile = await userService.getMyProfile();
      setUser(profile);
      setStoredUser(profile);
      return profile;
    } catch {
      return summary;
    }
  }, []);

  const register = useCallback(async ({ firstName, lastName, email, password }) => {
    return authService.register({ firstName, lastName, email, password });
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await userService.getMyProfile();
    setUser(profile);
    setStoredUser(profile);
    return profile;
  }, []);

  const updateUser = useCallback((nextProfile) => {
    setUser(nextProfile);
    setStoredUser(nextProfile);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && !isTokenExpired(token)),
      initializing,
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      logout,
      refreshProfile,
      updateUser,
    }),
    [
      token,
      user,
      initializing,
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      logout,
      refreshProfile,
      updateUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
