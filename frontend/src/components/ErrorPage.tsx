import {
  FileQuestion,
  Lock,
  LogOut,
  ServerCrash,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { ErrorStatus } from '../api/client';

const PAGES: Record<
  ErrorStatus,
  { icon: LucideIcon; title: string; text: string }
> = {
  401: {
    icon: LogOut,
    title: 'Your session has ended',
    text: 'Please sign in again to continue. Anything you had not saved yet needs to be entered again.',
  },
  403: {
    icon: Lock,
    title: 'You do not have access',
    text: 'Your account is not allowed to see this page. If you need it, ask an admin of your organization.',
  },
  404: {
    icon: FileQuestion,
    title: 'Page not found',
    text: 'This page does not exist, or it is no longer available. Check the address for typing mistakes.',
  },
  500: {
    icon: ServerCrash,
    title: 'Something went wrong',
    text: 'This is a problem on our side, not something you did. Please try again in a moment.',
  },
};

interface Props {
  status: ErrorStatus;
  children: ReactNode; // the way out: a button or link
}

export function ErrorPage({ status, children }: Props) {
  const { icon: Icon, title, text } = PAGES[status];

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center px-5 py-24 text-center"
    >
      <span className="bg-surface text-muted mb-5 flex size-14 items-center justify-center rounded-2xl border shadow-sm">
        <Icon className="size-6" />
      </span>
      <p className="text-muted text-xs font-medium">Error {status}</p>
      <h1 className="mt-1 text-xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted mt-2 mb-6 text-balance">{text}</p>
      {children}
    </div>
  );
}
