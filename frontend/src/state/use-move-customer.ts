import { toast } from 'sonner';
import { getErrorMessage } from '../api/client';
import type { Customer, CustomerStage } from '../api/customers';
import { fullName } from '../lib/format';
import { STAGES } from '../lib/stages';
import { useCustomers } from './customers-context';

export function useMoveCustomer() {
  const { update } = useCustomers();

  return async (customer: Customer, stage: CustomerStage) => {
    if (stage === customer.stage) {
      return;
    }
    try {
      await update(customer.id, { stage });
      toast.success(`${fullName(customer)} moved to ${STAGES[stage].label}`);
    } catch (error) {
      toast.error(`Could not move ${fullName(customer)}`, {
        description: getErrorMessage(error),
      });
    }
  };
}
