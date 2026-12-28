import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';

const COLORS = [
  'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200',
  'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  'bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200',
  'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200',
  'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
];

interface Props {
  name: string;
  seed: number; // the ID: the color stays the same when the name changes
  large?: boolean;
}

// Decorative: the full name is always written next to it
export function Avatar({ name, seed, large = false }: Props) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none',
        large ? 'size-11 text-base' : 'size-6 text-[10px]',
        COLORS[seed % COLORS.length],
      )}
    >
      {initials(name)}
    </span>
  );
}
