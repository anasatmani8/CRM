import { createContext, useContext } from 'react';
import type { Customer, CustomerStage } from '../api/customers';

// The dialogs that can be opened from several places in the app
export interface Dialogs {
  createCustomer: (stage?: CustomerStage) => void;
  editCustomer: (customer: Customer) => void;
  deleteCustomer: (customer: Customer) => void;
  openPalette: () => void;
  canDelete: boolean; // only hides the buttons, the server enforces the rule
}

export const DialogsContext = createContext<Dialogs | null>(null);

export function useDialogs(): Dialogs {
  const dialogs = useContext(DialogsContext);
  if (!dialogs) {
    throw new Error('useDialogs must be used inside DialogsProvider');
  }
  return dialogs;
}
