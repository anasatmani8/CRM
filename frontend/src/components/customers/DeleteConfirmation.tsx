import { useState } from 'react';
import { useMatch, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { getErrorMessage } from '../../api/client';
import type { Customer } from '../../api/customers';
import { fullName } from '../../lib/format';
import { useCustomerPath } from '../../lib/use-customer-path';
import { useCustomers } from '../../state/customers-context';
import { Button } from '../ui/Button';

interface Props {
  customer: Customer;
  onClose: () => void;
}

export function DeleteConfirmation({ customer, onClose }: Props) {
  const { remove } = useCustomers();
  const navigate = useNavigate();
  const customerPath = useCustomerPath();
  const openId = useMatch('/customers/:id')?.params.id;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setBusy(true);
    setError(null);
    try {
      await remove(customer.id);
      if (openId === String(customer.id)) {
        void navigate(customerPath(null), { replace: true });
      }
      toast.success(`${fullName(customer)} deleted`);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="p-5 pt-2">
      <p className="text-muted">
        <span className="text-ink font-medium">{fullName(customer)}</span> will
        be removed for everyone in your workspace. This cannot be undone.
      </p>
      {error && (
        <p
          className="bg-danger-soft text-danger mt-4 rounded-md px-3 py-2"
          role="alert"
        >
          {error}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={() => void handleDelete()}
        >
          {busy ? 'Deleting…' : 'Delete customer'}
        </Button>
      </div>
    </div>
  );
}
