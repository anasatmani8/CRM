import { createContext, useContext } from 'react';
import type { Customer, CustomerInput } from '../api/customers';

export interface CustomersState {
  customers: Customer[] | null; // null: not loaded yet
  loadError: unknown; // set when the latest load failed
  reload: () => Promise<void>;
  revision: number; // grows with each saved update, e.g. to reload a timeline
  // These reject when the server refuses, the caller shows the reason
  create: (data: CustomerInput) => Promise<Customer>;
  update: (id: number, data: Partial<CustomerInput>) => Promise<Customer>;
  remove: (id: number) => Promise<void>;
}

export const CustomersContext = createContext<CustomersState | null>(null);

export function useCustomers(): CustomersState {
  const state = useContext(CustomersContext);
  if (!state) {
    throw new Error('useCustomers must be used inside CustomersProvider');
  }
  return state;
}
