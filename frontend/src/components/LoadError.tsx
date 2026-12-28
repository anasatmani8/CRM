import { WifiOff } from 'lucide-react';
import { getErrorMessage, getErrorStatus } from '../api/client';
import { ErrorPage } from './ErrorPage';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

interface Props {
  error: unknown;
  onRetry: () => void;
}

// Shown in place of something that could not be loaded
export function LoadError({ error, onRetry }: Props) {
  const status = getErrorStatus(error);
  const retry = (
    <Button variant="primary" onClick={onRetry}>
      Try again
    </Button>
  );

  if (status) {
    return <ErrorPage status={status}>{retry}</ErrorPage>;
  }
  return (
    <div role="alert">
      <EmptyState
        icon={WifiOff}
        title="Could not load this"
        text={getErrorMessage(error)}
      >
        {retry}
      </EmptyState>
    </div>
  );
}
