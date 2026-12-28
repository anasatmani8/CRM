import { SquareKanban, List, Search, SearchX, UserPlus, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useMatch, useNavigate, useSearchParams } from 'react-router';
import type { CustomerStage } from '../api/customers';
import { getErrorMessage } from '../api/client';
import { CustomerDrawer } from '../components/customers/CustomerDrawer';
import { CustomerTable } from '../components/customers/CustomerTable';
import { PipelineBoard } from '../components/customers/PipelineBoard';
import { LoadError } from '../components/LoadError';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { cn } from '../lib/cn';
import { fullName } from '../lib/format';
import { STAGE_KEYS, STAGES } from '../lib/stages';
import { useCustomerPath } from '../lib/use-customer-path';
import { useCustomers } from '../state/customers-context';
import { useDialogs } from '../state/dialogs-context';

const VIEWS = [
  { value: 'list', label: 'List', icon: List },
  { value: 'board', label: 'Board', icon: SquareKanban },
];

// Stays mounted while the drawer opens and closes, so the search text and the
// scroll position behind it are kept.
export function CustomersPage() {
  const { customers, loadError, reload } = useCustomers();
  const { createCustomer } = useDialogs();
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<CustomerStage | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const customerPath = useCustomerPath();
  const openId = useMatch('/customers/:id')?.params.id;
  const view = searchParams.get('view') === 'board' ? 'board' : 'list';

  const search = query.trim().toLowerCase();
  const found =
    customers?.filter((customer) =>
      `${fullName(customer)} ${customer.email} ${customer.phone}`
        .toLowerCase()
        .includes(search),
    ) ?? [];
  // The columns of the board are the stages, a stage filter makes no sense there
  const shown =
    view === 'list' && stage
      ? found.filter((customer) => customer.stage === stage)
      : found;

  function renderContent() {
    if (!customers) {
      return loadError ? (
        <LoadError error={loadError} onRetry={() => void reload()} />
      ) : (
        <div role="status" aria-label="Loading customers" className="p-5">
          {Array.from({ length: 8 }, (_, row) => (
            <div key={row} className="flex h-11 items-center gap-3">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="hidden h-4 flex-1 md:block" />
            </div>
          ))}
        </div>
      );
    }
    if (customers.length === 0) {
      return (
        <EmptyState
          icon={UserPlus}
          title="Add your first customer"
          text="Customers you add show up here and on the pipeline board."
        >
          <Button variant="primary" onClick={() => createCustomer()}>
            New customer
          </Button>
        </EmptyState>
      );
    }
    if (shown.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="No matching customers"
          text="Try another search, or remove the filters."
        >
          <Button
            onClick={() => {
              setQuery('');
              setStage(null);
            }}
          >
            Clear filters
          </Button>
        </EmptyState>
      );
    }
    return (
      <motion.div
        key={view}
        className="h-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {view === 'board' ? (
          <PipelineBoard customers={shown} />
        ) : (
          <CustomerTable customers={shown} />
        )}
      </motion.div>
    );
  }

  return (
    <>
      <h1 className="sr-only">{view === 'board' ? 'Pipeline' : 'Customers'}</h1>
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b px-4 py-2">
        <div className="relative w-full sm:w-60">
          <Search className="text-muted pointer-events-none absolute top-2 left-2.5 size-4" />
          <input
            className="field h-8 px-8"
            aria-label="Filter customers"
            placeholder="Filter by name, email, phone…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => setQuery('')}
              className="text-muted hover:text-ink absolute top-2 right-2"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {view === 'list' && (
          <div
            role="group"
            aria-label="Filter by stage"
            className="flex flex-wrap gap-1"
          >
            {[null, ...STAGE_KEYS].map((value) => (
              <button
                key={value ?? 'all'}
                type="button"
                aria-pressed={stage === value}
                onClick={() => setStage(value)}
                className={cn(
                  'flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors',
                  stage === value
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'text-muted hover:bg-hover hover:text-ink',
                )}
              >
                {value ? STAGES[value].label : 'All'}
                <span className="tabular-nums opacity-70">
                  {value
                    ? found.filter((customer) => customer.stage === value)
                        .length
                    : found.length}
                </span>
              </button>
            ))}
          </div>
        )}

        <div
          role="group"
          aria-label="View"
          className="bg-canvas ml-auto flex rounded-md border p-0.5"
        >
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() =>
                setSearchParams(value === 'board' ? { view: 'board' } : {})
              }
              className={cn(
                'relative flex h-6.5 items-center gap-1.5 rounded px-2 text-xs font-medium transition-colors',
                view === value ? 'text-ink' : 'text-muted hover:text-ink',
              )}
            >
              {view === value && (
                <motion.span
                  layoutId="view-pill"
                  className="bg-surface absolute inset-0 rounded border shadow-xs"
                  transition={{ type: 'spring', duration: 0.3, bounce: 0.1 }}
                />
              )}
              <Icon className="relative size-3.5" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {customers && loadError ? (
        <div
          role="alert"
          className="bg-danger-soft text-danger flex items-center justify-between gap-3 px-5 py-2"
        >
          Could not refresh the customers. {getErrorMessage(loadError)}
          <button
            type="button"
            className="shrink-0 font-medium underline"
            onClick={() => void reload()}
          >
            Try again
          </button>
        </div>
      ) : null}

      <div className="@container min-h-0 flex-1 overflow-auto">
        {renderContent()}
      </div>

      <CustomerDrawer
        id={openId}
        onClose={() => void navigate(customerPath(null))}
      />
    </>
  );
}
