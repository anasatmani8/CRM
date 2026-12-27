import { useCallback, useEffect, useState } from 'react';
import {
  createCustomer,
  deleteCustomer,
  getCustomers,
  updateCustomer,
  type Customer,
  type CustomerInput,
} from '../api/customers';
import {
  getErrorMessage,
  getErrorStatus,
  type ErrorStatus,
} from '../api/client';
import { CustomerForm } from '../components/CustomerForm';
import { CustomerTable } from '../components/CustomerTable';
import { ErrorPage } from '../components/ErrorPage';

interface Props {
  canDelete: boolean;
}

export function CustomersPage({ canDelete }: Props) {
  // null means "never loaded", which is different from an empty list
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [busy, setBusy] = useState(true); // a request is running
  const [error, setError] = useState<string | null>(null);
  const [loadStatus, setLoadStatus] = useState<ErrorStatus | null>(null);

  // Handles its own errors: a failed refresh must not look like a failed save.
  const loadCustomers = useCallback(
    () =>
      getCustomers().then(
        (data) => {
          setCustomers(data);
          setError(null);
        },
        (err: unknown) => {
          setError(`Could not load customers. ${getErrorMessage(err)}`);
          setLoadStatus(getErrorStatus(err));
        },
      ),
    [],
  );

  useEffect(() => {
    void loadCustomers().finally(() => setBusy(false));
  }, [loadCustomers]);

  async function handleRetry() {
    setBusy(true);
    await loadCustomers();
    setBusy(false);
  }

  // Errors are passed on to the form, which shows them next to the input.
  async function handleSave(data: CustomerInput) {
    setBusy(true);
    try {
      if (editing) {
        await updateCustomer(editing.id, data);
      } else {
        await createCustomer(data);
      }
      await loadCustomers();
      setEditing(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(customer: Customer) {
    setBusy(true);
    try {
      await deleteCustomer(customer.id);
      if (editing?.id === customer.id) {
        setEditing(null);
      }
      await loadCustomers();
    } catch (err) {
      setError(`Could not delete customer. ${getErrorMessage(err)}`);
    } finally {
      setBusy(false);
    }
  }

  // Only when there is nothing to show. If a later reload fails, the list and
  // anything typed into the form stay, and the banner below reports the error.
  if (!customers && loadStatus) {
    return (
      <ErrorPage status={loadStatus}>
        <button className="primary" onClick={handleRetry} disabled={busy}>
          Try again
        </button>
      </ErrorPage>
    );
  }

  return (
    <main>
      <header className="page-header">
        <h1>Customers</h1>
        <p role="status">{busy ? 'Loading…' : ''}</p>
      </header>

      {error && (
        <div className="error banner" role="alert">
          <span>{error}</span>
          <button onClick={handleRetry} disabled={busy}>
            Reload list
          </button>
        </div>
      )}

      <div className="layout">
        {/* A new key makes React recreate the form, which resets its inputs */}
        <CustomerForm
          key={editing?.id ?? 'new'}
          customer={editing}
          disabled={busy}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />

        <section className="card">
          <h2>All customers{customers && ` (${customers.length})`}</h2>
          {customers ? (
            <CustomerTable
              customers={customers}
              disabled={busy}
              canDelete={canDelete}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          ) : (
            <p>{busy ? 'Loading customers…' : 'Customers are unavailable.'}</p>
          )}
        </section>
      </div>
    </main>
  );
}
