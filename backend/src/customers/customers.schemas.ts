import { z } from 'zod';
import { CUSTOMER_STAGES } from './custumers.interface.js';

// TypeScript types disappear at runtime, so they cannot protect the API from
// bad requests. These schemas do the runtime check, and the types below are
// derived from them so that the two can never drift apart.

// Path parameters are strings, so convert first. The maximum is the largest
// value of a PostgreSQL integer; anything above would be a database error.
export const customerIdSchema = z.coerce
  .number('ID must be a number')
  .int('ID must be a whole number')
  .min(1, 'ID must be at least 1')
  .max(2_147_483_647, 'ID is too large');

const name = (label: string) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(100, `${label} must be at most 100 characters`)
    // e.g. PostgreSQL cannot store a NUL character in text
    .regex(/^\P{Cc}*$/u, `${label} contains invalid characters`);

// strictObject rejects unknown keys, so a client cannot send its own `id`.
export const createCustomerSchema = z.strictObject({
  firstName: name('First name'),
  lastName: name('Last name'),
  email: z
    .string('Email is required')
    .trim()
    .toLowerCase() // so Max@x.de and max@x.de count as the same email
    .pipe(z.email('Email must be a valid email address').max(254)),
  phone: z
    .string('Phone is required')
    .trim()
    .max(30, 'Phone must be at most 30 characters')
    // Optional +, then 5-15 digits that may be separated by spaces or ()/.-
    .regex(
      /^\+?(?:[\s()/.-]*\d){5,15}[\s()/.-]*$/,
      'Phone must be a valid phone number',
    ),
  // The database fills in "lead". Not .default() here: the update schema below
  // is derived from this one and would then reset the stage on every update.
  stage: z
    .enum(
      CUSTOMER_STAGES,
      `Stage must be one of: ${CUSTOMER_STAGES.join(', ')}`,
    )
    .optional(),
});

// PATCH is a partial update: every field is optional, but at least one is needed.
export const updateCustomerSchema = createCustomerSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field');

export type CreateCustomer = z.infer<typeof createCustomerSchema>;
export type UpdateCustomer = z.infer<typeof updateCustomerSchema>;
