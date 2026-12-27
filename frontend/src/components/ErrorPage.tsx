import type { ReactNode } from 'react';
import type { ErrorStatus } from '../api/client';

const TEXTS: Record<ErrorStatus, { title: string; text: string }> = {
  401: {
    title: 'Your session has ended',
    text: 'Please sign in again to continue. Anything you had not saved yet needs to be entered again.',
  },
  403: {
    title: 'You do not have access',
    text: 'Your account is not allowed to see this page. If you need it, ask an admin of your organization.',
  },
  404: {
    title: 'Page not found',
    text: 'This page does not exist, or it is no longer available. Check the address for typing mistakes.',
  },
  500: {
    title: 'Something went wrong',
    text: 'This is a problem on our side, not something you did. Please try again in a moment.',
  },
};

interface Props {
  status: ErrorStatus;
  children: ReactNode; // the way out: a button or link
}

export function ErrorPage({ status, children }: Props) {
  const { title, text } = TEXTS[status];

  return (
    <main className="error-page" role="alert">
      <p className="error-code">Error {status}</p>
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </main>
  );
}
