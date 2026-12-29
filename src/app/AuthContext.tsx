import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured } from '../lib/supabase/client';
import type { ShopRow } from '../lib/supabase/database.types';
import { authService, shopService } from '../services';

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  activeShop: ShopRow | null;
  shops: ShopRow[];
  refreshShops: () => Promise<ShopRow[]>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  configured: false,
  loading: false,
  session: null,
  user: null,
  activeShop: null,
  shops: [],
  refreshShops: async () => [],
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [shops, setShops] = useState<ShopRow[]>([]);

  const refreshShops = useCallback(async (): Promise<ShopRow[]> => {
    if (!isSupabaseConfigured) return [];
    try {
      const list = await shopService.getMyShops();
      setShops(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    authService
      .getSession()
      .then(async (initial) => {
        if (!mounted) return;
        setSession(initial);
        if (initial) {
          await refreshShops();
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const subscription = authService.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        void refreshShops();
      } else {
        setShops([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [refreshShops]);

  const logout = useCallback(async () => {
    await authService.logout();
    setSession(null);
    setShops([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        configured: isSupabaseConfigured,
        loading,
        session,
        user: session?.user ?? null,
        activeShop: shops[0] ?? null,
        shops,
        refreshShops,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
