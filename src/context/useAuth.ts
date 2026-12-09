import { createContext, useContext } from 'react';
import type { AccountResponse } from '../types/user';
import type { LoginRequest, ProfileSetup } from '../types/auth';

// Apart from AuthContext.tsx, which may then export only its component (React fast refresh).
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

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
