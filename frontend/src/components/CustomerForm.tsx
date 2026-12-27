import { useState, type ChangeEvent, type FormEvent } from 'react';
import { getErrorMessage } from '../api/client';
import type { Customer, CustomerInput } from '../api/customers';

const EMPTY: CustomerInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
};

interface Props {
  customer: Customer | null; // null means "create a new customer"
  disabled: boolean;
  onSave: (data: CustomerInput) => Promise<void>;
  onCancel: () => void;
}

export function CustomerForm({ customer, disabled, onSave, onCancel }: Props) {
  const [values, setValues] = useState<CustomerInput>(() =>
    customer
      ? {
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
        }
      : EMPTY,
  );
  const [error, setError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    setError(null);

    try {
      await onSave(values);
      setValues(EMPTY);
    } catch (err) {
      setError(getErrorMessage(err)); // keep the input so it can be corrected
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>
        {customer
          ? `Edit ${customer.firstName} ${customer.lastName}`
          : 'New customer'}
      </h2>

      <label>
        First name
        <input
          name="firstName"
          value={values.firstName}
          onChange={handleChange}
          maxLength={100}
          required
        />
      </label>
      <label>
        Last name
        <input
          name="lastName"
          value={values.lastName}
          onChange={handleChange}
          maxLength={100}
          required
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        Phone
        <input
          name="phone"
          type="tel"
          value={values.phone}
          onChange={handleChange}
          maxLength={30}
          required
        />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={disabled}>
          {customer ? 'Save changes' : 'Add customer'}
        </button>
        {customer && (
          <button type="button" onClick={onCancel} disabled={disabled}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
