import {
  Copy,
  History,
  Mail,
  Pencil,
  Phone,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog, Tabs } from 'radix-ui';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Customer } from '../../api/customers';
import { fullName } from '../../lib/format';
import { useCustomers } from '../../state/customers-context';
import { useDialogs } from '../../state/dialogs-context';
import { useActivity } from '../../state/use-activity';
import { ActivityComposer } from '../activity/ActivityComposer';
import { ActivityTimeline } from '../activity/ActivityTimeline';
import { ErrorPage } from '../ErrorPage';
import { LoadError } from '../LoadError';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { Skeleton } from '../ui/Skeleton';
import { StageMenu } from './StageMenu';

interface Props {
  id: string | undefined; // from the address, undefined means closed
  onClose: () => void;
}

export function CustomerDrawer({ id, onClose }: Props) {
  return (
    <Dialog.Root
      open={id !== undefined}
      onOpenChange={(isOpen) => !isOpen && onClose()}
    >
      <AnimatePresence>
        {id !== undefined && (
          <Dialog.Portal forceMount key="drawer">
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-30 bg-black/20 dark:bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              aria-describedby={undefined}
              // Focus the drawer itself, not its first button (Edit)
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                (event.currentTarget as HTMLElement).focus();
              }}
              // Clicking a notification must not close the drawer
              onInteractOutside={(event) => {
                if (
                  (event.target as Element).closest('[data-sonner-toaster]')
                ) {
                  event.preventDefault();
                }
              }}
            >
              <motion.div
                className="bg-surface fixed inset-y-0 right-0 z-30 flex w-full max-w-xl flex-col border-l shadow-2xl outline-none"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
              >
                <DrawerContent id={id} onClose={onClose} />
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function DrawerContent({ id, onClose }: { id: string; onClose: () => void }) {
  const { customers, loadError, reload } = useCustomers();
  const customer = customers?.find((item) => String(item.id) === id);

  if (customer) {
    // The key makes React start afresh for another customer, so one
    // customer's history can never appear under another's name.
    return (
      <CustomerDetails
        key={customer.id}
        customer={customer}
        onClose={onClose}
      />
    );
  }

  return (
    <>
      <div className="flex justify-end p-3">
        <Dialog.Title className="sr-only">Customer</Dialog.Title>
        <CloseButton />
      </div>
      {customers ? (
        <ErrorPage status={404}>
          <Button variant="primary" onClick={onClose}>
            Go to customers
          </Button>
        </ErrorPage>
      ) : loadError ? (
        <LoadError error={loadError} onRetry={() => void reload()} />
      ) : (
        <div role="status" aria-label="Loading" className="space-y-4 px-5">
          <Skeleton className="h-11 w-56" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}
    </>
  );
}

function CloseButton() {
  return (
    <Dialog.Close asChild>
      <Button variant="ghost" icon aria-label="Close">
        <X className="size-4" />
      </Button>
    </Dialog.Close>
  );
}

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity' },
  { value: 'notes', label: 'Notes' },
];

function CustomerDetails({
  customer,
  onClose,
}: {
  customer: Customer;
  onClose: () => void;
}) {
  const { editCustomer, deleteCustomer, canDelete } = useDialogs();
  const { entries, error, reload } = useActivity(customer.id);
  const [tab, setTab] = useState('overview');
  const name = fullName(customer);
  const notes = entries?.filter(
    (entry) =>
      entry.kind === 'interaction' && entry.interaction.type === 'note',
  );

  function renderTimeline(list: typeof entries | undefined, empty: string) {
    if (error && !list) {
      return <LoadError error={error} onRetry={() => void reload()} />;
    }
    if (!list) {
      return (
        <div role="status" aria-label="Loading" className="space-y-5">
          {[1, 2, 3].map((row) => (
            <div key={row} className="flex gap-3">
              <Skeleton className="size-7 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </div>
          ))}
        </div>
      );
    }
    return (
      <>
        {error ? (
          <p
            role="alert"
            className="bg-danger-soft text-danger mb-4 flex items-center justify-between rounded-md px-3 py-1.5"
          >
            The latest entries could not be loaded.
            <button
              className="font-medium underline"
              onClick={() => void reload()}
            >
              Try again
            </button>
          </p>
        ) : null}
        {list.length > 0 ? (
          <ActivityTimeline entries={list} />
        ) : (
          <EmptyState
            icon={tab === 'notes' ? StickyNote : History}
            title={tab === 'notes' ? 'No notes yet' : 'No activity yet'}
            text={empty}
          />
        )}
      </>
    );
  }

  return (
    <>
      <header className="px-5 pt-4 pb-3">
        <div className="flex items-start gap-3">
          <Avatar name={name} seed={customer.id} large />
          <div className="min-w-0 flex-1">
            <Dialog.Title className="truncate text-lg font-semibold tracking-tight">
              {name}
            </Dialog.Title>
            <p className="text-muted truncate">{customer.email}</p>
          </div>
          <div className="flex">
            <Button
              variant="ghost"
              icon
              aria-label="Edit"
              title="Edit"
              onClick={() => editCustomer(customer)}
            >
              <Pencil className="size-4" />
            </Button>
            {canDelete && (
              <Button
                variant="ghost"
                icon
                aria-label="Delete"
                title="Delete"
                className="hover:text-danger!"
                onClick={() => deleteCustomer(customer)}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
            <Button variant="ghost" icon aria-label="Close" onClick={onClose}>
              <X className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <Tabs.Root
        value={tab}
        onValueChange={setTab}
        className="flex min-h-0 flex-1 flex-col"
      >
        <Tabs.List
          aria-label="Customer details"
          className="flex shrink-0 gap-5 border-b px-5"
        >
          {TABS.map(({ value, label }) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className="text-muted hover:text-ink data-[state=active]:text-ink relative h-10 font-medium transition-colors"
            >
              {label}
              {value === 'activity' && entries && ` (${entries.length})`}
              {value === 'notes' && notes && ` (${notes.length})`}
              {tab === value && (
                <motion.span
                  layoutId="drawer-tab"
                  className="bg-accent absolute inset-x-0 -bottom-px h-0.5 rounded-full"
                  transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
                />
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content
          value="overview"
          className="flex-1 overflow-y-auto p-5 outline-none"
        >
          <dl className="grid grid-cols-[6rem_1fr] items-center gap-y-3">
            <dt className="text-muted">Stage</dt>
            <dd>
              <StageMenu customer={customer} />
            </dd>
            <ContactRow
              label="Email"
              value={customer.email}
              href={`mailto:${customer.email}`}
            />
            <ContactRow
              label="Phone"
              value={customer.phone}
              href={`tel:${customer.phone.replace(/[^\d+]/g, '')}`}
            />
          </dl>
          <div className="mt-7 mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Latest activity</h2>
            <Button variant="ghost" onClick={() => setTab('activity')}>
              Log activity
            </Button>
          </div>
          {renderTimeline(
            entries?.slice(0, 3),
            'Calls, emails and meetings with this customer will appear here.',
          )}
        </Tabs.Content>

        {/* forceMount keeps an unfinished text when switching tabs */}
        <Tabs.Content
          value="activity"
          forceMount
          className="flex-1 space-y-6 overflow-y-auto p-5 outline-none data-[state=inactive]:hidden"
        >
          <ActivityComposer customerId={customer.id} onSaved={reload} />
          {renderTimeline(
            entries,
            'Log your first call, email or meeting above.',
          )}
        </Tabs.Content>

        <Tabs.Content
          value="notes"
          forceMount
          className="flex-1 space-y-6 overflow-y-auto p-5 outline-none data-[state=inactive]:hidden"
        >
          <ActivityComposer
            customerId={customer.id}
            notesOnly
            onSaved={reload}
          />
          {renderTimeline(
            notes,
            'Notes are only visible to your own workspace.',
          )}
        </Tabs.Content>
      </Tabs.Root>
    </>
  );
}

function ContactRow({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href: string;
}) {
  const Icon = label === 'Email' ? Mail : Phone;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error('Your browser did not allow copying');
    }
  }

  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2">
        <Icon aria-hidden className="text-muted size-4 shrink-0" />
        <a className="hover:text-accent truncate" href={href}>
          {value}
        </a>
        <button
          type="button"
          aria-label={`Copy ${label.toLowerCase()}`}
          onClick={() => void handleCopy()}
          className="text-muted hover:bg-hover hover:text-ink flex size-6 shrink-0 items-center justify-center rounded"
        >
          <Copy className="size-3.5" />
        </button>
      </dd>
    </>
  );
}
