import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode; // the way forward: a button
}

export function EmptyState({ icon: Icon, title, text, children }: Props) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="bg-surface text-muted mb-4 flex size-12 items-center justify-center rounded-xl border shadow-sm">
        <Icon className="size-5" />
      </div>
      <h2 className="font-semibold">{title}</h2>
      <p className="text-muted mt-1 mb-4 max-w-xs text-balance">{text}</p>
      {children}
    </div>
  );
}
