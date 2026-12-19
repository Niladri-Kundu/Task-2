import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, testConnection } from './firebase';
import { MenuItem, PageRoute } from './types';
import { SEED_MENU_ITEMS } from './data/restaurantData';
import { fetchMenuItems } from './services/firestoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const VALID_ROUTES: PageRoute[] = ['home', 'menu', 'reservations', 'about', 'contact', 'admin'];

function routeFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_ROUTES.includes(hash as PageRoute)) {
    return hash as PageRoute;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(routeFromHash);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(SEED_MENU_ITEMS);
  const [menuFromDatabase, setMenuFromDatabase] = useState(false);
  const [menuLoading, setMenuLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadMenu = useCallback(async () => {
    setMenuLoading(true);
    try {
      const result = await fetchMenuItems();
      setMenuItems(result.items);
      setMenuFromDatabase(result.fromDatabase);
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadMenu();
  }, [loadMenu]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(routeFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextRoute: PageRoute) => {
    if (window.location.hash !== `#${nextRoute}`) {
      window.location.hash = `#${nextRoute}`;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#231A14]">
        <Header currentRoute={route} onNavigate={handleNavigate} />

        <main className="flex-1">
          {route === 'home' && <HomePage menuItems={menuItems} onNavigate={handleNavigate} />}
          {route === 'menu' && <MenuPage menuItems={menuItems} loading={menuLoading} />}
          {route === 'reservations' && <ReservationsPage />}
          {route === 'about' && <AboutPage />}
          {route === 'contact' && <ContactPage />}
          {route === 'admin' && (
            <AdminPage
              user={user}
              authReady={authReady}
              menuItems={menuItems}
              menuFromDatabase={menuFromDatabase}
              onRefreshMenu={loadMenu}
            />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
      </div>
    </ErrorBoundary>
  );
}
