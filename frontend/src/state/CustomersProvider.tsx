import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createCustomer,
  deleteCustomer,
  getCustomers,
  updateCustomer,
  type Customer,
  type CustomerInput,
} from '../api/customers';
import { CustomersContext } from './customers-context';

// One copy of the customers for the list, the board, the drawer and the
// command palette, so a change in one of them is visible in all.
export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [revision, setRevision] = useState(0);
  // Counts changes made here. A list requested before a change is outdated.
  const changes = useRef(0);

  const reload = useCallback(async () => {
    // Asks again if something was changed here while the answer was on its way
    async function loadLatest(): Promise<Customer[]> {
      const changesBefore = changes.current;
      const data = await getCustomers();
      return changes.current === changesBefore ? data : loadLatest();
    }

    await loadLatest().then(
      (data) => {
        setCustomers(data);
        setLoadError(null);
      },
      (error: unknown) => setLoadError(error),
    );
  }, []);

  useEffect(() => {
    void reload();

    // Coming back to the tab shows what colleagues changed in the meantime
    const handleVisible = () => {
      if (document.visibilityState === 'visible') {
        void reload();
      }
    };
    document.addEventListener('visibilitychange', handleVisible);
    return () =>
      document.removeEventListener('visibilitychange', handleVisible);
  }, [reload]);

  const create = useCallback(async (data: CustomerInput) => {
    const created = await createCustomer(data);
    changes.current++;
    setCustomers((list) => list && [...list, created]);
    return created;
  }, []);

  const replace = useCallback((id: number, change: Partial<Customer>) => {
    changes.current++;
    setCustomers(
      (list) =>
        list &&
        list.map((item) => (item.id === id ? { ...item, ...change } : item)),
    );
  }, []);

  // Optimistic: shows the change at once, and takes it back if the server
  // refuses. This is what makes moving a card on the board feel instant.
  const update = useCallback(
    async (id: number, data: Partial<CustomerInput>) => {
      const before = customers?.find((customer) => customer.id === id);
      replace(id, data);
      try {
        const updated = await updateCustomer(id, data);
        replace(id, updated);
        setRevision((current) => current + 1);
        return updated;
      } catch (error) {
        if (before) {
          replace(id, before);
        }
        throw error;
      }
    },
    [customers, replace],
  );

  const remove = useCallback(async (id: number) => {
    await deleteCustomer(id);
    changes.current++;
    setCustomers((list) => list && list.filter((item) => item.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      customers,
      loadError,
      revision,
      reload,
      create,
      update,
      remove,
    }),
    [customers, loadError, revision, reload, create, update, remove],
  );

  return <CustomersContext value={value}>{children}</CustomersContext>;
}
