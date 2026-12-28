import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppRoute } from '../types';

interface RouterContextValue {
  route: AppRoute;
  navigate: (next: AppRoute, sectionId?: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  route: '/',
  navigate: () => {},
});

const VALID_ROUTES: AppRoute[] = ['/', '/demo', '/login', '/get-started', '/dashboard'];

function readRoute(): AppRoute {
  const path = window.location.pathname as AppRoute;
  return VALID_ROUTES.includes(path) ? path : '/';
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => readRoute());

  useEffect(() => {
    const onPop = () => setRoute(readRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: AppRoute, sectionId?: string) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
      setRoute(next);
    }
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return <RouterContext.Provider value={{ route, navigate }}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}
