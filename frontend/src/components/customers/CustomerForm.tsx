import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { getErrorMessage } from '../../api/client';
import type {
  Customer,
  CustomerInput,
  CustomerStage,
} from '../../api/customers';
import { fullName } from '../../lib/format';
import { STAGE_KEYS, STAGES } from '../../lib/stages';
import { useCustomerPath } from '../../lib/use-customer-path';
import { useCustomers } from '../../state/customers-context';
import { Button } from '../ui/Button';

interface Props {
  customer: Customer | null; // null means "create a new customer"
  initialStage?: CustomerStage;
  onClose: () => void;
}

const FIELDS = [
  { name: 'firstName', label: 'First name', type: 'text', maxLength: 100 },
  { name: 'lastName', label: 'Last name', type: 'text', maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', maxLength: 254 },
  { name: 'phone', label: 'Phone', type: 'tel', maxLength: 30 },
] as const;

export function CustomerForm({ customer, initialStage, onClose }: Props) {
  const { create, update } = useCustomers();
  const navigate = useNavigate();
  const customerPath = useCustomerPath();
  const [values, setValues] = useState<CustomerInput>(() => ({
    firstName: customer?.firstName ?? '',
    lastName: customer?.lastName ?? '',
    email: customer?.email ?? '',
    phone: customer?.phone ?? '',
    stage: customer?.stage ?? initialStage ?? 'lead',
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    setBusy(true);
    setError(null);

    try {
      if (customer) {
        const updated = await update(customer.id, values);
        toast.success(`${fullName(updated)} updated`);
      } else {
        const created = await create(values);
        toast.success(`${fullName(created)} added`, {
          action: {
            label: 'Open',
            onClick: () => void navigate(customerPath(created.id)),
          },
        });
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err)); // keep the input so it can be corrected
      setBusy(false);
    }
  }

  return (
    <form className="p-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ name, label, type, maxLength }) => (
          <label key={name} className="grid gap-1.5 font-medium">
            {label}
            <input
              className="field font-normal"
              name={name}
              type={type}
              maxLength={maxLength}
              value={values[name]}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [name]: event.target.value,
                }))
              }
              required
            />
          </label>
        ))}
        <label className="grid gap-1.5 font-medium sm:col-span-2">
          Stage
          <select
            className="field font-normal"
            name="stage"
            value={values.stage}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                stage: event.target.value as CustomerStage,
              }))
            }
          >
            {STAGE_KEYS.map((stage) => (
              <option key={stage} value={stage}>
                {STAGES[stage].label}
              </option>
            ))}
          </select>
        </label>
      </div>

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
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Saving…' : customer ? 'Save changes' : 'Add customer'}
        </Button>
      </div>
    </form>
  );
}
