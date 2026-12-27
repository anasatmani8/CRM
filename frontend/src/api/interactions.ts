import { jsonBody, request } from './client';

export type InteractionType = 'call' | 'meeting' | 'email' | 'note';

export const TYPE_LABELS: Record<InteractionType, string> = {
  call: 'Phone call',
  meeting: 'Meeting',
  email: 'Email',
  note: 'Internal note',
};

export interface Interaction {
  id: number;
  type: InteractionType;
  description: string;
  occurredAt: string; // UTC, e.g. "2026-12-22T09:30:00.000Z"
  loggedBy: string;
}

export interface InteractionInput {
  type: InteractionType;
  description: string;
  occurredAt?: string; // left out: now
}

// The server returns the newest first
export async function getInteractions(
  customerId: string,
): Promise<Interaction[]> {
  const response = await request(
    `/customers/${encodeURIComponent(customerId)}/interactions`,
  );
  return response.json();
}

export async function createInteraction(
  customerId: string,
  data: InteractionInput,
): Promise<void> {
  await request(
    `/customers/${encodeURIComponent(customerId)}/interactions`,
    jsonBody('POST', data),
  );
}
