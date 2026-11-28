import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '../services/usersApi';
import { authApi } from '../services/authApi';
import type { AccountResponse } from '../types/user';
import type { LoginRequest, ProfileSetup } from '../types/auth';
import { ApiError, onSessionExpired } from '../services/httpClient';
import { PASSWORD_TOO_SHORT } from '../utils/passwords';

const INVALID_CREDENTIALS = 'Nieprawidłowa nazwa użytkownika lub hasło.';
const TOO_MANY_ATTEMPTS = 'Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za kilka minut.';
const AUTH_ME_KEY = ['auth', 'me'] as const;

interface AuthContextType {
  user: AccountResponse | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  setupProfile: (data: ProfileSetup) => Promise<void>;
  /** Reloads the current user, e.g. after their profile changed. */
  refetch: () => Promise<unknown>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const { data: user, isLoading, refetch } = useQuery({
    queryKey: AUTH_ME_KEY,
    queryFn: async () => {
      try {
        return await usersApi.getMe();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return null; // Not logged in
        }
        throw err;
      }
    },
    retry: false, // Don't retry on 401
    staleTime: Infinity, // Keep user data fresh until explicitly invalidated
  });

  /** Signed out: forgets the user and everything loaded for them, so the next user to sign in here sees none of it. */
  const signOutLocally = useCallback(() => {
    queryClient.setQueryData(AUTH_ME_KEY, null);
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== AUTH_ME_KEY[0] });
  }, [queryClient]);

  // The refresh token was refused (expired, revoked, or the password changed): back to the login page.
  useEffect(() => onSessionExpired(signOutLocally), [signOutLocally]);

  const login = async (data: LoginRequest) => {
    try {
      setError(null);
      await authApi.login(data);
      await refetch();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status === 401 ? INVALID_CREDENTIALS : err.status === 429 ? TOO_MANY_ATTEMPTS : err.message);
      }
      throw err;
    }
  };

  const setupProfile = async (data: ProfileSetup) => {
    try {
      setError(null);
      await authApi.setupProfile(data);
      await refetch();
    } catch (err) {
      if (err instanceof ApiError) {
        // The page checks the length first; 422 is the API's own password rule.
        setError(err.status === 422 ? PASSWORD_TOO_SHORT : err.message);
      }
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      signOutLocally();
    }
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, login, setupProfile, refetch, logout, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
