import { ArrowDown, ArrowUp, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Customer } from '../../api/customers';
import { cn } from '../../lib/cn';
import { fullName } from '../../lib/format';
import { STAGE_KEYS } from '../../lib/stages';
import { useCustomerPath } from '../../lib/use-customer-path';
import { useDialogs } from '../../state/dialogs-context';
import { Avatar } from '../ui/Avatar';
import { StageMenu } from './StageMenu';

type SortKey = 'name' | 'stage' | 'email';

const COMPARE: Record<SortKey, (a: Customer, b: Customer) => number> = {
  name: (a, b) => fullName(a).localeCompare(fullName(b)),
  email: (a, b) => a.email.localeCompare(b.email),
  stage: (a, b) => STAGE_KEYS.indexOf(a.stage) - STAGE_KEYS.indexOf(b.stage),
};

const HEAD =
  'bg-surface text-muted sticky top-0 z-10 h-9 border-b px-3 text-left text-xs font-medium';
const CELL = 'h-11 border-b px-3';
const ACTION =
  'text-muted hover:bg-raised hover:text-ink inline-flex size-7 items-center justify-center rounded-md transition-colors';

// Still a real <table>: screen readers announce rows and columns with it
export function CustomerTable({ customers }: { customers: Customer[] }) {
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({
    key: 'name',
    descending: false,
  });
  const { editCustomer, deleteCustomer, canDelete } = useDialogs();
  const navigate = useNavigate();
  const customerPath = useCustomerPath();

  const sorted = customers.toSorted(
    (a, b) => COMPARE[sort.key](a, b) * (sort.descending ? -1 : 1),
  );

  // The whole row is clickable for convenience. Keyboard users have the link.
  function handleRowClick(
    event: MouseEvent<HTMLTableRowElement>,
    customer: Customer,
  ) {
    const target = event.target as Element;
    const isInRow = event.currentTarget.contains(target); // menus are not
    if (isInRow && !target.closest('a, button')) {
      void navigate(customerPath(customer.id));
    }
  }

  function sortHeader(key: SortKey, label: string, className?: string) {
    const active = sort.key === key;
    const Arrow = sort.descending ? ArrowDown : ArrowUp;
    return (
      <th
        className={cn(HEAD, className)}
        aria-sort={
          active ? (sort.descending ? 'descending' : 'ascending') : 'none'
        }
      >
        <button
          type="button"
          className="hover:text-ink flex items-center gap-1"
          onClick={() =>
            setSort({ key, descending: active && !sort.descending })
          }
        >
          {label}
          {active && <Arrow aria-hidden className="size-3" />}
        </button>
      </th>
    );
  }

  return (
    // The columns shown depend on the space next to the sidebar (@container).
    // Separate borders, because collapsed ones do not stick with the header
    <table className="w-full border-separate border-spacing-0">
      <thead>
        <tr>
          {sortHeader('name', 'Name', 'pl-5')}
          {sortHeader('stage', 'Stage')}
          {sortHeader('email', 'Email', 'hidden @2xl:table-cell')}
          <th className={cn(HEAD, 'hidden @4xl:table-cell')}>Phone</th>
          <th className={cn(HEAD, 'pr-5')}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((customer) => {
          const name = fullName(customer);
          return (
            <tr
              key={customer.id}
              onClick={(event) => handleRowClick(event, customer)}
              className="group hover:bg-hover/60 cursor-pointer transition-colors"
            >
              <td
                className={cn(
                  CELL,
                  'w-full max-w-0 pl-5 @2xl:w-auto @2xl:max-w-64',
                )}
              >
                <Link
                  to={customerPath(customer.id)}
                  className="flex items-center gap-2.5 font-medium"
                >
                  <Avatar name={name} seed={customer.id} />
                  <span className="truncate">{name}</span>
                </Link>
              </td>
              <td className={cn(CELL, 'w-px whitespace-nowrap @2xl:w-auto')}>
                <StageMenu customer={customer} />
              </td>
              <td
                className={cn(
                  CELL,
                  'text-muted hidden max-w-64 truncate @2xl:table-cell',
                )}
              >
                {customer.email}
              </td>
              <td
                className={cn(
                  CELL,
                  'text-muted hidden whitespace-nowrap tabular-nums @4xl:table-cell',
                )}
              >
                {customer.phone}
              </td>
              <td className={cn(CELL, 'w-px pr-4')}>
                {/* Always visible on touch screens, which cannot hover */}
                <div className="flex justify-end transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 pointer-fine:opacity-0">
                  <a
                    className={cn(ACTION, '@max-lg:hidden')}
                    href={`mailto:${customer.email}`}
                    aria-label={`Email ${name}`}
                    title="Email"
                  >
                    <Mail className="size-4" />
                  </a>
                  <a
                    className={cn(ACTION, '@max-lg:hidden')}
                    href={`tel:${customer.phone.replace(/[^\d+]/g, '')}`}
                    aria-label={`Call ${name}`}
                    title="Call"
                  >
                    <Phone className="size-4" />
                  </a>
                  <button
                    type="button"
                    className={ACTION}
                    aria-label={`Edit ${name}`}
                    title="Edit"
                    onClick={() => editCustomer(customer)}
                  >
                    <Pencil className="size-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      className={cn(ACTION, 'hover:text-danger!')}
                      aria-label={`Delete ${name}`}
                      title="Delete"
                      onClick={() => deleteCustomer(customer)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
