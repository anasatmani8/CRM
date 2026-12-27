import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  getErrorMessage,
  getErrorStatus,
  type ErrorStatus,
} from '../api/client';
import { getCustomer, type Customer } from '../api/customers';
import {
  createInteraction,
  getInteractions,
  type Interaction,
  type InteractionInput,
} from '../api/interactions';
import { ErrorPage } from '../components/ErrorPage';
import { InteractionForm } from '../components/InteractionForm';
import { InteractionList } from '../components/InteractionList';

export function CustomerProfilePage() {
  const { id = '' } = useParams();
  // The key makes React start afresh when the address changes to another
  // customer, so one customer's data can never appear under another's name.
  return <CustomerProfile key={id} id={id} />;
}

interface Profile {
  customer: Customer;
  interactions: Interaction[];
}

function CustomerProfile({ id }: { id: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<ErrorStatus | null>(null);

  const load = useCallback(
    () =>
      // Both at the same time, which is faster than one after the other
      Promise.all([getCustomer(id), getInteractions(id)])
        .then(
          ([customer, interactions]) => {
            setProfile({ customer, interactions });
            setError(null);
          },
          (err: unknown) => {
            setError(`Could not load the customer. ${getErrorMessage(err)}`);
            setErrorStatus(getErrorStatus(err));
          },
        )
        .finally(() => setBusy(false)),
    [id],
  );

  useEffect(() => {
    void load();
  }, [load]);

  function handleRetry() {
    setBusy(true);
    void load();
  }

  // A failed save is passed on to the form, which shows it next to the input.
  // A failed reload after it is not: the interaction has been saved by then.
  async function handleSave(data: InteractionInput) {
    setBusy(true);
    try {
      await createInteraction(id, data);
    } catch (err) {
      setBusy(false);
      throw err;
    }
    await load();
  }

  const errorBanner = error && (
    <div className="error banner profile-error" role="alert">
      <span>{error}</span>
      <button onClick={handleRetry} disabled={busy}>
        Try again
      </button>
    </div>
  );

  const backLink = <Link to="/">← All customers</Link>;

  if (profile) {
    const { customer, interactions } = profile;

    return (
      <main>
        {backLink}
        <h1 className="profile-name">
          {customer.firstName} {customer.lastName}
        </h1>
        {errorBanner}
        <div className="layout">
          <div className="stack">
            <section className="card">
              <h2>Contact</h2>
              <dl>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${customer.email}`}>{customer.email}</a>
                </dd>
                <dt>Phone</dt>
                <dd>{customer.phone}</dd>
              </dl>
            </section>
            <InteractionForm disabled={busy} onSave={handleSave} />
          </div>
          <section className="card">
            <h2>Interaction history ({interactions.length})</h2>
            <InteractionList interactions={interactions} />
          </section>
        </div>
      </main>
    );
  }

  if (error && errorStatus) {
    return (
      <ErrorPage status={errorStatus}>
        {errorStatus === 500 ? (
          <button className="primary" onClick={handleRetry} disabled={busy}>
            Try again
          </button>
        ) : (
          <Link className="button primary" to="/">
            Go to customers
          </Link>
        )}
      </ErrorPage>
    );
  }

  return (
    <main>
      {backLink}
      {errorBanner || <p role="status">Loading…</p>}
    </main>
  );
}
