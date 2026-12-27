import { useCallback, useEffect, useState } from 'react';
import { getCurrentUser, signOut, type User } from './api/auth';
import { getErrorMessage, setSessionLostHandler } from './api/client';
import { CustomersPage } from './pages/CustomersPage';
import { LoginPage } from './pages/LoginPage';
import './App.css';

function App() {
  // undefined: not known yet, null: nobody is signed in
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(
    () =>
      getCurrentUser().then(
        (currentUser) => {
          setUser(currentUser);
          setError(null);
        },
        (err: unknown) => setError(getErrorMessage(err)),
      ),
    [],
  );

  useEffect(() => {
    // Any 401 while working, e.g. an expired session, leads back to the login
    setSessionLostHandler(() => setUser(null));
    void loadUser();
  }, [loadUser]);

  async function handleSignOut() {
    try {
      await signOut();
      setError(null);
      setUser(null);
    } catch (err) {
      setError(`Could not sign out. ${getErrorMessage(err)}`);
    }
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

  if (user === null) {
    return <LoginPage onSignedIn={setUser} />;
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
      <CustomersPage canDelete={user.role === 'admin'} />
    </>
  );
}

export default App;
