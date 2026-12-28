import { cn } from '../../lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-hover animate-pulse rounded motion-reduce:animate-none',
        className,
      )}
    />
  );
}
