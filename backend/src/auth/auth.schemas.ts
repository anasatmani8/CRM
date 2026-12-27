import { z } from 'zod';

export const signInSchema = z.strictObject({
  email: z.string('Email is required').trim().toLowerCase().min(1).max(254),
  // Not trimmed: spaces can be part of a password
  password: z.string('Password is required').min(1).max(200),
});

export type SignIn = z.infer<typeof signInSchema>;
