import { useState } from 'react';
import { Link } from 'react-router';
import type { Customer } from '../api/customers';

interface Props {
  customers: Customer[];
  disabled: boolean;
  canDelete: boolean; // only hides the button, the server enforces the rule
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerTable({
  customers,
  disabled,
  canDelete,
  onEdit,
  onDelete,
}: Props) {
  // Deleting cannot be undone, so the row asks for a second click first.
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  if (customers.length === 0) {
    return <p>No customers yet. Add your first one with the form.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => {
            const fullName = `${customer.firstName} ${customer.lastName}`;

            return (
              <tr key={customer.id}>
                <td>
                  <Link to={`/customers/${customer.id}`}>{fullName}</Link>
                </td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td>
                  {confirmingId === customer.id ? (
                    <div className="actions">
                      <button
                        className="danger"
                        disabled={disabled}
                        aria-label={`Confirm deleting ${fullName}`}
                        onClick={() => {
                          setConfirmingId(null);
                          onDelete(customer);
                        }}
                      >
                        Confirm
                      </button>
                      <button onClick={() => setConfirmingId(null)}>
                        Keep
                      </button>
                    </div>
                  ) : (
                    <div className="actions">
                      <button
                        disabled={disabled}
                        aria-label={`Edit ${fullName}`}
                        onClick={() => onEdit(customer)}
                      >
                        Edit
                      </button>
                      {canDelete && (
                        <button
                          disabled={disabled}
                          aria-label={`Delete ${fullName}`}
                          onClick={() => setConfirmingId(customer.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
