import { z } from 'zod';
import { INTERACTION_TYPES } from './interaction.interface.js';

const EARLIEST = new Date('1900-01-01T00:00:00Z');

// strictObject rejects unknown keys, so a client cannot choose the
// organization, the customer or the person who logged the interaction.
export const createInteractionSchema = z.strictObject({
  type: z.enum(
    INTERACTION_TYPES,
    `Type must be one of: ${INTERACTION_TYPES.join(', ')}`,
  ),
  description: z
    .string('Description is required')
    .trim()
    .min(1, 'Description is required')
    .max(5000, 'Description must be at most 5000 characters')
    // Line breaks and tabs are fine, other control characters are not
    .regex(/^[\P{Cc}\r\n\t]*$/u, 'Description contains invalid characters'),
  // Left out means "now". The time zone (Z or +01:00) is required, because
  // "10:30" alone is a different moment in Berlin than in London.
  occurredAt: z.iso
    .datetime({
      offset: true,
      error: 'Date must be a valid date and time with a time zone',
    })
    .transform((value) => new Date(value))
    // Catches typing mistakes such as the year 0202
    .refine((date) => date >= EARLIEST, 'Date is too far in the past')
    .refine((date) => date <= new Date(), 'Date must not be in the future')
    .optional(),
});

export type CreateInteraction = z.infer<typeof createInteractionSchema>;
