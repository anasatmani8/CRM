import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Customer, CustomerStage } from '../api/customers';
import { CustomerForm } from '../components/customers/CustomerForm';
import { DeleteConfirmation } from '../components/customers/DeleteConfirmation';
import { CommandPalette } from '../components/shell/CommandPalette';
import { Modal } from '../components/ui/Modal';
import type { Theme } from '../lib/use-theme';
import { DialogsContext, type Dialogs } from './dialogs-context';

type OpenDialog =
  | { kind: 'create'; stage?: CustomerStage }
  | { kind: 'edit'; customer: Customer }
  | { kind: 'delete'; customer: Customer }
  | { kind: 'palette' };

interface Props {
  canDelete: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

export function DialogsProvider({
  canDelete,
  theme,
  onToggleTheme,
  onSignOut,
  children,
}: Props) {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault(); // Ctrl+K belongs to the browser otherwise
        event.stopImmediatePropagation(); // and to the Vite DevTools in development
        // Never replaces a half-filled form
        setDialog((current) => {
          if (current === null) {
            return { kind: 'palette' };
          }
          return current.kind === 'palette' ? null : current;
        });
      }
    }
    // Capture: runs before the listeners of anything else on the page
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  const dialogs = useMemo<Dialogs>(
    () => ({
      createCustomer: (stage) => setDialog({ kind: 'create', stage }),
      editCustomer: (customer) => setDialog({ kind: 'edit', customer }),
      deleteCustomer: (customer) => setDialog({ kind: 'delete', customer }),
      openPalette: () => setDialog({ kind: 'palette' }),
      canDelete,
    }),
    [canDelete],
  );

  return (
    <DialogsContext value={dialogs}>
      {children}

      <Modal
        open={dialog?.kind === 'create' || dialog?.kind === 'edit'}
        onClose={close}
        title={dialog?.kind === 'edit' ? 'Edit customer' : 'New customer'}
        className="max-w-lg"
      >
        <CustomerForm
          customer={dialog?.kind === 'edit' ? dialog.customer : null}
          initialStage={dialog?.kind === 'create' ? dialog.stage : undefined}
          onClose={close}
        />
      </Modal>

      <Modal
        open={dialog?.kind === 'delete'}
        onClose={close}
        title="Delete this customer?"
      >
        {dialog?.kind === 'delete' && (
          <DeleteConfirmation customer={dialog.customer} onClose={close} />
        )}
      </Modal>

      <Modal
        open={dialog?.kind === 'palette'}
        onClose={close}
        title="Command palette"
        hideTitle
        className="max-w-xl overflow-hidden"
      >
        <CommandPalette
          theme={theme}
          onToggleTheme={onToggleTheme}
          onSignOut={onSignOut}
          onCreate={() => setDialog({ kind: 'create' })}
          onClose={close}
        />
      </Modal>
    </DialogsContext>
  );
}
