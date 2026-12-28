import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { GetStartedPage } from '../features/auth/GetStartedPage';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { DemoPage } from '../features/demo/DemoPage';
import { HomePage } from '../features/home/HomePage';
import { RouterProvider, useRouter } from './RouterContext';

function AppShell() {
  const { route } = useRouter();

  // Standalone dashboard shell with its own header, sidebar, and mobile bottom nav
  if (route === '/dashboard') {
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
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
