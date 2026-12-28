import { LucideProvider } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import { toast, Toaster } from 'sonner';
import { getCurrentUser, signOut, type User } from './api/auth';
import {
  getErrorMessage,
  getErrorStatus,
  setSessionLostHandler,
} from './api/client';
import { ErrorPage } from './components/ErrorPage';
import { LoadError } from './components/LoadError';
import { AppShell } from './components/shell/AppShell';
import { Button } from './components/ui/Button';
import { Skeleton } from './components/ui/Skeleton';
import { useTheme } from './lib/use-theme';
import { CustomersPage } from './pages/CustomersPage';
import { LoginPage } from './pages/LoginPage';
import { CustomersProvider } from './state/CustomersProvider';
import { DialogsProvider } from './state/DialogsProvider';

const homeLink = (
  <Link
    className="bg-accent text-on-accent flex h-8 items-center rounded-md px-3 font-medium"
    to="/"
  >
    Go to customers
  </Link>
);

function App() {
  // undefined: not known yet, null: nobody is signed in,
  // 'expired': was signed in, but the server no longer accepts the session
  const [user, setUser] = useState<User | null | undefined | 'expired'>(
    undefined,
  );
  const [loadError, setLoadError] = useState<unknown>(null);
  const { theme, toggleTheme } = useTheme();

  const loadUser = useCallback(
    () =>
      getCurrentUser().then(
        (currentUser) => {
          setUser(currentUser);
          setLoadError(null);
        },
        (err: unknown) => setLoadError(err),
      ),
    [],
  );

  useEffect(() => {
    // A 401 only means "expired" for someone who was signed in. It is also the
    // answer to a first visit and to a wrong password.
    setSessionLostHandler(() =>
      setUser((current) => (current ? 'expired' : null)),
    );
    void loadUser();
  }, [loadUser]);

  async function handleSignOut() {
    try {
      await signOut();
      setUser(null);
    } catch (err) {
      if (getErrorStatus(err) === 401) {
        setUser(null); // The session had already ended
        return;
      }
      toast.error('Could not sign out', { description: getErrorMessage(err) });
    }
  }

  function renderContent() {
    if (user === undefined) {
      return loadError ? (
        <main>
          <LoadError error={loadError} onRetry={() => void loadUser()} />
        </main>
      ) : (
        <main
          role="status"
          aria-label="Loading"
          className="flex min-h-dvh items-center justify-center"
        >
          <Skeleton className="size-10 rounded-xl" />
        </main>
      );
    }

    if (user === 'expired') {
      return (
        <main>
          <ErrorPage status={401}>
            <Button variant="primary" onClick={() => setUser(null)}>
              Sign in again
            </Button>
          </ErrorPage>
        </main>
      );
    }

    if (user === null) {
      return <LoginPage onSignedIn={setUser} />;
    }

    return (
      <CustomersProvider>
        <DialogsProvider
          canDelete={user.role === 'admin'}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSignOut={() => void handleSignOut()}
        >
          <AppShell
            user={user}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSignOut={() => void handleSignOut()}
          >
            <Routes>
              {/* One page for both addresses: with an ID, its drawer is open */}
              <Route element={<CustomersPage />}>
                <Route index />
                <Route path="customers/:id" />
              </Route>
              <Route
                path="*"
                element={<ErrorPage status={404}>{homeLink}</ErrorPage>}
              />
              {/* To look at the pages, e.g. /errors/403. Not in the real build */}
              {import.meta.env.DEV &&
                ([401, 403, 404, 500] as const).map((status) => (
                  <Route
                    key={status}
                    path={`errors/${status}`}
                    element={<ErrorPage status={status}>{homeLink}</ErrorPage>}
                  />
                ))}
            </Routes>
          </AppShell>
        </DialogsProvider>
      </CustomersProvider>
    );
  }

  return (
    // "user" follows the system setting for less motion
    <MotionConfig reducedMotion="user">
      <LucideProvider strokeWidth={1.5}>
        {renderContent()}
        <Toaster theme={theme} position="bottom-right" />
      </LucideProvider>
    </MotionConfig>
  );
}

export default App;
