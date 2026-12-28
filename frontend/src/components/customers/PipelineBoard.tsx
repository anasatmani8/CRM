import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type DragEvent } from 'react';
import { Link } from 'react-router';
import type { Customer, CustomerStage } from '../../api/customers';
import { cn } from '../../lib/cn';
import { fullName } from '../../lib/format';
import { STAGE_KEYS, STAGES } from '../../lib/stages';
import { useCustomerPath } from '../../lib/use-customer-path';
import { useDialogs } from '../../state/dialogs-context';
import { useMoveCustomer } from '../../state/use-move-customer';
import { Avatar } from '../ui/Avatar';
import { StageMenu } from './StageMenu';

// A type of our own, so files or text dragged onto the board are ignored
const DRAG_TYPE = 'application/x-crm-customer';

// Uses the browser's own drag and drop, so no extra library is needed. The
// stage badge on each card is the alternative for keyboard and touch.
export function PipelineBoard({ customers }: { customers: Customer[] }) {
  const { createCustomer } = useDialogs();
  const moveCustomer = useMoveCustomer();
  const customerPath = useCustomerPath();
  const [dragged, setDragged] = useState<Customer | null>(null);
  const [target, setTarget] = useState<CustomerStage | null>(null);

  // Needed for both events: a quick movement may only trigger "enter".
  // Asks the event and not the state, which may not be up to date yet.
  function allowDrop(event: DragEvent, stage: CustomerStage) {
    if (event.dataTransfer.types.includes(DRAG_TYPE)) {
      event.preventDefault(); // marks this as a place to drop
      setTarget(stage);
    }
  }

  function handleDrop(event: DragEvent, stage: CustomerStage) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData(DRAG_TYPE));
    const customer = customers.find((item) => item.id === id);
    if (customer) {
      void moveCustomer(customer, stage);
    }
    setDragged(null);
    setTarget(null);
  }

  return (
    <div className="flex h-full gap-3 overflow-x-auto p-4">
      {STAGE_KEYS.map((stage) => {
        const { label, dot } = STAGES[stage];
        const cards = customers.filter((customer) => customer.stage === stage);

        return (
          <section
            key={stage}
            aria-label={label}
            onDragEnter={(event) => allowDrop(event, stage)}
            onDragOver={(event) => allowDrop(event, stage)}
            onDrop={(event) => handleDrop(event, stage)}
            className={cn(
              'bg-canvas flex w-64 shrink-0 flex-col rounded-lg border transition-colors xl:w-auto xl:min-w-0 xl:flex-1',
              dragged && target === stage && 'border-accent bg-accent-soft',
            )}
          >
            <header className="flex h-10 shrink-0 items-center gap-2 pr-1.5 pl-3">
              <span className={cn('size-2 rounded-full', dot)} />
              <h2 className="font-medium">{label}</h2>
              <span className="text-muted text-xs tabular-nums">
                {cards.length}
              </span>
              <button
                type="button"
                aria-label={`New customer in ${label}`}
                onClick={() => createCustomer(stage)}
                className="text-muted hover:bg-hover hover:text-ink ml-auto flex size-7 items-center justify-center rounded-md"
              >
                <Plus className="size-4" />
              </button>
            </header>
            <ul className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
              {cards.map((customer) => (
                // layoutId makes the card glide when it changes columns
                <motion.li
                  key={customer.id}
                  layoutId={`card-${customer.id}`}
                  transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
                >
                  <div
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData(
                        DRAG_TYPE,
                        String(customer.id),
                      );
                      setDragged(customer);
                    }}
                    onDragEnd={() => {
                      setDragged(null);
                      setTarget(null);
                    }}
                    className={cn(
                      'bg-surface relative cursor-grab rounded-md border p-3 shadow-xs transition hover:shadow-md active:cursor-grabbing',
                      dragged?.id === customer.id && 'opacity-40',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Avatar name={fullName(customer)} seed={customer.id} />
                      {/* ::after stretches the link over the whole card */}
                      <Link
                        to={customerPath(customer.id)}
                        draggable={false}
                        className="truncate font-medium after:absolute after:inset-0"
                      >
                        {fullName(customer)}
                      </Link>
                    </div>
                    <p className="text-muted mt-1.5 truncate text-xs">
                      {customer.email}
                    </p>
                    <div className="relative z-10 mt-2.5 w-fit">
                      <StageMenu customer={customer} />
                    </div>
                  </div>
                </motion.li>
              ))}
              {cards.length === 0 && (
                <li className="text-muted flex flex-1 items-center justify-center rounded-md border border-dashed p-4 text-center text-xs">
                  {dragged ? 'Drop here' : `No customers in ${label}`}
                </li>
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
