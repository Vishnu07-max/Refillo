import { useEffect } from 'react';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { GetStartedPage } from '../features/auth/GetStartedPage';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { DemoPage } from '../features/demo/DemoPage';
import { HomePage } from '../features/home/HomePage';
import { AuthProvider, useAuth } from './AuthContext';
import { RouterProvider, useRouter } from './RouterContext';

function AppShell() {
  const { route, navigate } = useRouter();
  const { configured, loading, user } = useAuth();

  // Protect /dashboard when Supabase backend is configured
  useEffect(() => {
    if (route === '/dashboard' && configured && !loading && !user) {
      navigate('/login');
    }
  }, [route, configured, loading, user, navigate]);

  // Standalone dashboard shell with its own header, sidebar, and mobile bottom nav
  if (route === '/dashboard') {
    if (configured && loading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-check-cream">
          <div className="rounded-3xl border-3 border-ink bg-paper px-8 py-6 font-display text-lg font-extrabold text-forest-dark shadow-retro">
            Loading REFILLO...
          </div>
        </div>
      );
    }
    return <DashboardPage />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Navbar />
      <div className="flex-1">
        {route === '/' && <HomePage />}
        {route === '/demo' && <DemoPage />}
        {route === '/login' && <LoginPage />}
        {route === '/get-started' && <GetStartedPage />}
      </div>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </AuthProvider>
  );
}
