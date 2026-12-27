import { ApiError, jsonBody, request } from './client';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  organizationId: number;
  organizationName: string;
}

// Page scripts cannot read the HttpOnly cookie, so we ask the server who is
// signed in. null means nobody, which is a normal answer and not an error.
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await request('/auth/me');
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function signIn(email: string, password: string): Promise<User> {
  const response = await request(
    '/auth/sign-in',
    jsonBody('POST', { email, password }),
  );
  return response.json();
}

export async function signOut(): Promise<void> {
  await request('/auth/sign-out', { method: 'POST' });
}
