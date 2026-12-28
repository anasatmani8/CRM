import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:opacity-90',
  secondary: 'bg-surface border hover:bg-hover',
  ghost: 'text-muted hover:bg-hover hover:text-ink',
  danger: 'bg-danger text-white hover:opacity-90 dark:text-black',
};

interface Props extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS;
  icon?: boolean; // square, for a button that holds only an icon
}

export function Button({
  variant = 'secondary',
  icon = false,
  className,
  type = 'button', // the HTML default, submit, causes surprises in forms
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition disabled:cursor-default disabled:opacity-50',
        icon ? 'w-8' : 'px-3',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
