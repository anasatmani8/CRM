import { ChevronRight, Menu, Moon, PanelLeft, Plus, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { Link, useMatch, useSearchParams } from 'react-router';
import type { User } from '../../api/auth';
import { fullName } from '../../lib/format';
import {
  readPreference,
  savePreference,
  type Theme,
} from '../../lib/use-theme';
import { useCustomers } from '../../state/customers-context';
import { useDialogs } from '../../state/dialogs-context';
import { Button } from '../ui/Button';
import { Sidebar } from './Sidebar';

interface Props {
  user: User;
  theme: Theme;
  onToggleTheme: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

export function AppShell({
  user,
  theme,
  onToggleTheme,
  onSignOut,
  children,
}: Props) {
  const { createCustomer } = useDialogs();
  const [collapsed, setCollapsed] = useState(
    () => readPreference('sidebar') === 'collapsed',
  );
  const [menuOpen, setMenuOpen] = useState(false); // small screens only

  function toggleCollapsed() {
    savePreference('sidebar', collapsed ? 'open' : 'collapsed');
    setCollapsed(!collapsed);
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      <motion.aside
        className="hidden shrink-0 overflow-hidden border-r md:block"
        initial={false}
        animate={{ width: collapsed ? 57 : 232 }}
        transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
      >
        <Sidebar user={user} collapsed={collapsed} onSignOut={onSignOut} />
      </motion.aside>

      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <AnimatePresence>
          {menuOpen && (
            <Dialog.Portal forceMount key="menu">
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-40 bg-black/40"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  className="bg-canvas fixed inset-y-0 left-0 z-50 w-64 border-r outline-none"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
                >
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Sidebar
                    user={user}
                    onNavigate={() => setMenuOpen(false)}
                    onSignOut={onSignOut}
                  />
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      <div className="bg-surface flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <Button
            variant="ghost"
            icon
            className="md:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-4" />
          </Button>
          <Button
            variant="ghost"
            icon
            className="max-md:hidden"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
          >
            <PanelLeft className="size-4" />
          </Button>
          <Breadcrumbs workspace={user.organizationName} />
          <div className="ml-auto flex items-center gap-1.5">
            <Button
              variant="ghost"
              icon
              aria-label={`Use ${theme === 'dark' ? 'light' : 'dark'} mode`}
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </Button>
            <Button
              variant="primary"
              aria-label="New customer"
              onClick={() => createCustomer()}
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">New customer</span>
            </Button>
          </div>
        </header>
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}

function Breadcrumbs({ workspace }: { workspace: string }) {
  const { customers } = useCustomers();
  const [searchParams] = useSearchParams();
  const openId = useMatch('/customers/:id')?.params.id;
  const isHome = useMatch('/') !== null;
  const customer = customers?.find((item) => String(item.id) === openId);
  const isBoard = searchParams.get('view') === 'board';
  const section = isBoard ? 'Pipeline' : 'Customers';
  const separator = (
    <ChevronRight aria-hidden className="text-muted size-3.5 shrink-0" />
  );

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-1 font-medium"
    >
      <span className="text-muted hidden truncate sm:inline">{workspace}</span>
      <span className="hidden sm:inline">{separator}</span>
      {isHome ? (
        <span aria-current="page">{section}</span>
      ) : (
        <Link
          className="text-muted hover:text-ink"
          to={isBoard ? '/?view=board' : '/'}
        >
          {section}
        </Link>
      )}
      {customer && (
        <>
          {separator}
          <span className="truncate" aria-current="page">
            {fullName(customer)}
          </span>
        </>
      )}
    </nav>
  );
}
