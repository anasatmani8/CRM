export const INTERACTION_TYPES = ['call', 'meeting', 'email', 'note'] as const;

export type InteractionType = (typeof INTERACTION_TYPES)[number];

export interface Interaction {
  id: number;
  type: InteractionType;
  description: string;
  occurredAt: Date; // sent as UTC, e.g. "2026-12-22T09:30:00.000Z"
  loggedBy: string;
}
