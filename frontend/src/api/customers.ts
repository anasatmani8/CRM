import { jsonBody, request } from './client';

export type CustomerStage = 'lead' | 'contacted' | 'proposal' | 'won' | 'lost';

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  stage: CustomerStage;
}

export type CustomerInput = Omit<Customer, 'id'>;

export interface StageChange {
  id: number;
  fromStage: CustomerStage;
  toStage: CustomerStage;
  changedAt: string;
  changedBy: string;
}

export async function getCustomers(): Promise<Customer[]> {
  const response = await request('/customers');
  return response.json();
}

// The server returns the newest first
export async function getStageChanges(id: number): Promise<StageChange[]> {
  const response = await request(`/customers/${id}/stage-changes`);
  return response.json();
}

export async function createCustomer(data: CustomerInput): Promise<Customer> {
  const response = await request('/customers', jsonBody('POST', data));
  return response.json();
}

export async function updateCustomer(
  id: number,
  data: Partial<CustomerInput>,
): Promise<Customer> {
  const response = await request(`/customers/${id}`, jsonBody('PATCH', data));
  return response.json();
}

export async function deleteCustomer(id: number): Promise<void> {
  await request(`/customers/${id}`, { method: 'DELETE' });
}
