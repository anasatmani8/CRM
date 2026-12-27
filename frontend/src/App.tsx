import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import { getCurrentUser, signOut, type User } from './api/auth';
import {
  getErrorMessage,
  getErrorStatus,
  setSessionLostHandler,
  type ErrorStatus,
} from './api/client';
import { ErrorPage } from './components/ErrorPage';
import { CustomerProfilePage } from './pages/CustomerProfilePage';
import { CustomersPage } from './pages/CustomersPage';
import { LoginPage } from './pages/LoginPage';
import './App.css';

const homeLink = (
  <Link className="button primary" to="/">
    Go to customers
  </Link>
);

function App() {
  // undefined: not known yet, null: nobody is signed in,
  // 'expired': was signed in, but the server no longer accepts the session
  const [user, setUser] = useState<User | null | undefined | 'expired'>(
    undefined,
  );
  const [error, setError] = useState<string | null>(null);
  const [loadStatus, setLoadStatus] = useState<ErrorStatus | null>(null);

  const loadUser = useCallback(
    () =>
      getCurrentUser().then(
        (currentUser) => {
          setUser(currentUser);
          setError(null);
        },
        (err: unknown) => {
          setError(getErrorMessage(err));
          setLoadStatus(getErrorStatus(err));
        },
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

  function handleSignedIn(signedInUser: User) {
    setError(null); // may still hold a message for the previous user
    setUser(signedInUser);
  }

  async function handleSignOut() {
    try {
      await signOut();
      setError(null);
      setUser(null);
    } catch (err) {
      if (getErrorStatus(err) === 401) {
        setUser(null); // The session had already ended
        return;
      }
      setError(`Could not sign out. ${getErrorMessage(err)}`);
    }
  }

  if (user === undefined && loadStatus) {
    return (
      <ErrorPage status={loadStatus}>
        <button className="primary" onClick={loadUser}>
          Try again
        </button>
      </ErrorPage>
    );
  }

  if (user === undefined) {
    return (
      <main>
        {error ? (
          <div className="error banner" role="alert">
            <span>{error}</span>
            <button onClick={loadUser}>Try again</button>
          </div>
        ) : (
          <p role="status">Loading…</p>
        )}
      </main>
    );
  }

  if (user === 'expired') {
    return (
      <ErrorPage status={401}>
        <button className="primary" onClick={() => setUser(null)}>
          Sign in again
        </button>
      </ErrorPage>
    );
  }

  if (user === null) {
    return <LoginPage onSignedIn={handleSignedIn} />;
  }

  return (
    <>
      <div className="topbar">
        <strong>{user.organizationName}</strong>
        <div className="actions">
          <span>
            {user.name} ({user.role})
          </span>
          <button onClick={handleSignOut}>Sign out</button>
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <Routes>
        <Route
          index
          element={<CustomersPage canDelete={user.role === 'admin'} />}
        />
        <Route path="customers/:id" element={<CustomerProfilePage />} />
        <Route
          path="*"
          element={<ErrorPage status={404}>{homeLink}</ErrorPage>}
        />
        {/* To look at the pages, e.g. /errors/403. Not part of the real build */}
        {import.meta.env.DEV &&
          ([401, 403, 404, 500] as const).map((status) => (
            <Route
              key={status}
              path={`errors/${status}`}
              element={<ErrorPage status={status}>{homeLink}</ErrorPage>}
            />
          ))}
      </Routes>
    </>
  );
}

export default App;
