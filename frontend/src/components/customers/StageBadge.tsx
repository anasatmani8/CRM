import type { CustomerStage } from '../../api/customers';
import { cn } from '../../lib/cn';
import { STAGES } from '../../lib/stages';

export function StageBadge({ stage }: { stage: CustomerStage }) {
  const { label, badge, dot } = STAGES[stage];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
        badge,
      )}
    >
      <span className={cn('size-1.5 rounded-full', dot)} />
      {label}
    </span>
  );
}
