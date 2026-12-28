import { Check } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import type { Customer, CustomerStage } from '../../api/customers';
import { cn } from '../../lib/cn';
import { fullName } from '../../lib/format';
import { STAGE_KEYS, STAGES } from '../../lib/stages';
import { useMoveCustomer } from '../../state/use-move-customer';
import { StageBadge } from './StageBadge';

// The badge doubles as the button. On the board this is also the way to move
// a card with the keyboard or on a touch screen, where dragging is no option.
export function StageMenu({ customer }: { customer: Customer }) {
  const moveCustomer = useMoveCustomer();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="rounded-full transition hover:brightness-95 dark:hover:brightness-125"
        aria-label={`Stage of ${fullName(customer)}: ${STAGES[customer.stage].label}. Change`}
      >
        <StageBadge stage={customer.stage} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="menu-panel"
          align="start"
          sideOffset={4}
        >
          <DropdownMenu.RadioGroup
            value={customer.stage}
            onValueChange={(stage) =>
              void moveCustomer(customer, stage as CustomerStage)
            }
          >
            {STAGE_KEYS.map((stage) => (
              <DropdownMenu.RadioItem
                key={stage}
                value={stage}
                className="menu-item"
              >
                <span
                  className={cn('size-2 rounded-full', STAGES[stage].dot)}
                />
                {STAGES[stage].label}
                <DropdownMenu.ItemIndicator className="ml-auto">
                  <Check className="size-4" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
