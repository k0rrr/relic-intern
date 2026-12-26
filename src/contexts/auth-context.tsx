import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as auth from '@/services/auth';
import type { Profile } from '@/types';

interface AuthValue {
  user: Profile | null;
  loading: boolean;
  signIn: (input: Parameters<typeof auth.signIn>[0]) => Promise<void>;
  signUp: (input: Parameters<typeof auth.signUp>[0]) => Promise<void>;
  signInAsDemo: (role: Profile['role']) => Promise<void>;
  signOut: () => Promise<void>;
  switchPlanForDemo: (plan: Profile['plan']) => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // TODO(supabase): supabase.auth.onAuthStateChange の購読に置き換える
  useEffect(() => {
    auth
      .getCurrentProfile()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  const apply = useCallback(
    (profile: Profile | null) => {
      setUser(profile);
      void queryClient.invalidateQueries();
    },
    [queryClient],
  );

  const value = useMemo<AuthValue>(
    () => ({
      user,
      loading,
      signIn: async (input) => apply(await auth.signIn(input)),
      signUp: async (input) => apply(await auth.signUp(input)),
      signInAsDemo: async (role) => apply(await auth.signInAsDemo(role)),
      signOut: async () => {
        await auth.signOut();
        apply(null);
      },
      switchPlanForDemo: async (plan) => apply(await auth.switchPlanForDemo(plan)),
    }),
    [user, loading, apply],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth は AuthProvider の内側で使ってください');
  return value;
}
