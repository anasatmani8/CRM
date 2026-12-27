import { jsonBody, request } from './client';

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export type CustomerInput = Omit<Customer, 'id'>;

export async function getCustomers(): Promise<Customer[]> {
  const response = await request('/customers');
  return response.json();
}

export async function createCustomer(data: CustomerInput): Promise<void> {
  await request('/customers', jsonBody('POST', data));
}

export async function updateCustomer(
  id: number,
  data: CustomerInput,
): Promise<void> {
  await request(`/customers/${id}`, jsonBody('PATCH', data));
}

export async function deleteCustomer(id: number): Promise<void> {
  await request(`/customers/${id}`, { method: 'DELETE' });
}
