import {
  Check,
  ChevronsUpDown,
  SquareKanban,
  LogOut,
  Search,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DropdownMenu } from 'radix-ui';
import { useId } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import type { User } from '../../api/auth';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';
import { useCustomers } from '../../state/customers-context';
import { useDialogs } from '../../state/dialogs-context';
import { Avatar } from '../ui/Avatar';

const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K';

interface Props {
  user: User;
  collapsed?: boolean;
  onNavigate?: () => void; // closes the sidebar on small screens
  onSignOut: () => void;
}

export function Sidebar({
  user,
  collapsed = false,
  onNavigate,
  onSignOut,
}: Props) {
  const { customers } = useCustomers();
  const { openPalette } = useDialogs();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const pillId = useId(); // the small-screen sidebar has a pill of its own

  const isBoard = searchParams.get('view') === 'board';
  const inCustomers = pathname === '/' || pathname.startsWith('/customers/');
  const links = [
    {
      to: '/',
      label: 'Customers',
      icon: Users,
      active: inCustomers && !isBoard,
      count: customers?.length,
    },
    {
      to: '/?view=board',
      label: 'Pipeline',
      icon: SquareKanban,
      active: inCustomers && isBoard,
    },
  ];
  const rowClass = cn(
    'relative flex h-8 w-full items-center gap-2.5 rounded-md px-2 font-medium transition-colors',
    collapsed && 'justify-center',
  );

  return (
    <div className="flex h-full flex-col gap-3 p-2">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          className="hover:bg-hover flex h-10 items-center gap-2.5 rounded-md px-1.5 text-left"
          aria-label={`Workspace: ${user.organizationName}`}
        >
          <span
            aria-hidden
            className="bg-accent text-on-accent flex size-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold"
          >
            {initials(user.organizationName)}
          </span>
          {!collapsed && (
            <>
              <span className="truncate font-semibold">
                {user.organizationName}
              </span>
              <ChevronsUpDown className="text-muted ml-auto size-3.5 shrink-0" />
            </>
          )}
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="menu-panel w-60"
            align="start"
            sideOffset={4}
          >
            <DropdownMenu.Label className="text-muted px-2 py-1.5 text-xs">
              Workspaces
            </DropdownMenu.Label>
            <DropdownMenu.Item className="menu-item">
              <span className="truncate">{user.organizationName}</span>
              <Check className="ml-auto size-4" />
            </DropdownMenu.Item>
            <p className="text-muted px-2 pb-1.5 text-xs">
              Your account belongs to this workspace only.
            </p>
            <DropdownMenu.Separator className="bg-line my-1 h-px" />
            <DropdownMenu.Item className="menu-item" onSelect={onSignOut}>
              <LogOut className="text-muted size-4" /> Sign out
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          openPalette();
        }}
        aria-label="Search"
        className={cn(
          rowClass,
          'bg-surface text-muted hover:text-ink border font-normal',
        )}
      >
        <Search className="size-4 shrink-0" />
        {!collapsed && (
          <>
            Search
            <kbd className="ml-auto text-[11px]">{SHORTCUT}</kbd>
          </>
        )}
      </button>

      <nav aria-label="Main" className="grid gap-0.5">
        {links.map(({ to, label, icon: Icon, active, count }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            className={cn(
              rowClass,
              active ? 'text-ink' : 'text-muted hover:text-ink hover:bg-hover',
            )}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                className="bg-surface absolute inset-0 rounded-md border shadow-xs"
                transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
              />
            )}
            <Icon className="relative size-4 shrink-0" />
            {!collapsed && <span className="relative">{label}</span>}
            {!collapsed && count !== undefined && (
              <span className="text-muted relative ml-auto text-xs tabular-nums">
                {count}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div
        className={cn(
          'mt-auto flex items-center gap-2.5 border-t px-1.5 pt-3 pb-1',
          collapsed && 'justify-center',
        )}
        title={`${user.name} (${user.role})`}
      >
        <Avatar name={user.name} seed={user.id} />
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <p className="truncate font-medium">{user.name}</p>
            <p className="text-muted text-xs capitalize">{user.role}</p>
          </div>
        )}
      </div>
    </div>
  );
}
