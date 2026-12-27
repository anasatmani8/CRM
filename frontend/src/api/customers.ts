// All HTTP code lives here, so components never deal with URLs or status codes.

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export type CustomerInput = Omit<Customer, 'id'>;

const API_URL = 'http://localhost:3000/api';

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed (HTTP ${response.status}).`;

  try {
    const { message } = (await response.json()) as {
      message?: string | string[];
    };

    // Validation errors arrive as ["email: Email must be ..."]. The part before
    // the colon is the field name, which the message itself already mentions.
    if (Array.isArray(message)) {
      return message.map((m) => m.replace(/^\w+: /, '')).join('. ');
    }
    return message ?? fallback;
  } catch {
    return fallback; // The body was not JSON
  }
}

async function request(path: string, options?: RequestInit): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    // fetch only rejects when no response arrived at all
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  // fetch does NOT reject on 4xx/5xx, so we have to check for them ourselves
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  return response;
}

function jsonBody(method: 'POST' | 'PATCH', data: CustomerInput): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}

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
