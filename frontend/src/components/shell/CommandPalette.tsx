import { Command } from 'cmdk';
import {
  SquareKanban,
  LogOut,
  Moon,
  Search,
  Sun,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { fullName } from '../../lib/format';
import { useCustomerPath } from '../../lib/use-customer-path';
import type { Theme } from '../../lib/use-theme';
import { useCustomers } from '../../state/customers-context';
import { StageBadge } from '../customers/StageBadge';
import { Avatar } from '../ui/Avatar';

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  onSignOut: () => void;
  onCreate: () => void;
  onClose: () => void;
}

const ITEM =
  'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 data-[selected=true]:bg-hover';
const GROUP =
  '[&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium';

// The default also matches scattered letters: "nora" found "Go to pipeline board"
function matchAllWords(value: string, search: string): number {
  const text = value.toLowerCase();
  const words = search.toLowerCase().split(/\s+/);
  return words.every((word) => text.includes(word)) ? 1 : 0;
}

export function CommandPalette({
  theme,
  onToggleTheme,
  onSignOut,
  onCreate,
  onClose,
}: Props) {
  const { customers } = useCustomers();
  const navigate = useNavigate();
  const customerPath = useCustomerPath();

  const actions: { label: string; icon: LucideIcon; run: () => void }[] = [
    { label: 'New customer', icon: UserPlus, run: onCreate },
    {
      label: 'Go to customer list',
      icon: Users,
      run: () => void navigate('/'),
    },
    {
      label: 'Go to pipeline board',
      icon: SquareKanban,
      run: () => void navigate('/?view=board'),
    },
    {
      label: `Use ${theme === 'dark' ? 'light' : 'dark'} mode`,
      icon: theme === 'dark' ? Sun : Moon,
      run: onToggleTheme,
    },
    { label: 'Sign out', icon: LogOut, run: onSignOut },
  ];

  return (
    <Command label="Search customers and actions" loop filter={matchAllWords}>
      <div className="flex items-center gap-2.5 border-b px-4">
        <Search className="text-muted size-4 shrink-0" />
        <Command.Input
          className="placeholder:text-muted h-12 w-full bg-transparent text-[15px] outline-none"
          placeholder="Search customers or run a command…"
        />
        <kbd className="text-muted rounded border px-1.5 py-0.5 text-[11px]">
          Esc
        </kbd>
      </div>
      <Command.List className="max-h-80 overflow-y-auto p-1.5">
        <Command.Empty className="text-muted py-10 text-center">
          Nothing found. Try a name or an email address.
        </Command.Empty>
        <Command.Group heading="Actions" className={GROUP}>
          {actions.map(({ label, icon: Icon, run }) => (
            <Command.Item
              key={label}
              className={ITEM}
              onSelect={() => {
                onClose();
                run();
              }}
            >
              <Icon className="text-muted size-4" />
              {label}
            </Command.Item>
          ))}
        </Command.Group>
        {customers && customers.length > 0 && (
          <Command.Group heading="Customers" className={GROUP}>
            {customers.map((customer) => (
              <Command.Item
                key={customer.id}
                // The value has to be unique, and two customers may share a name
                value={`${fullName(customer)} ${customer.email} ${customer.id}`}
                className={ITEM}
                onSelect={() => {
                  onClose();
                  void navigate(customerPath(customer.id));
                }}
              >
                <Avatar name={fullName(customer)} seed={customer.id} />
                <span className="truncate">{fullName(customer)}</span>
                <span className="text-muted hidden truncate sm:inline">
                  {customer.email}
                </span>
                <span className="ml-auto">
                  <StageBadge stage={customer.stage} />
                </span>
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
    </Command>
  );
}
