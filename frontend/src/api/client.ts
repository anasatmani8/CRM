// Shared by all API modules: sending requests and turning failures into errors.

const API_URL = 'http://localhost:3000/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The errors that have a page of their own, see ErrorPage
export type ErrorStatus = 401 | 403 | 404 | 500;

// Which error page fits when a page could not be loaded. null means none does,
// e.g. when the server cannot be reached: then the message says more.
export function getErrorStatus(error: unknown): ErrorStatus | null {
  if (!(error instanceof ApiError)) {
    return null;
  }
  const { status } = error;
  if (status === 401 || status === 403 || status === 404) {
    return status;
  }
  if (status === 400) {
    return 404; // The address holds an impossible ID, e.g. /customers/abc
  }
  return status >= 500 ? 500 : null;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

// Called when the server no longer accepts the session, e.g. after it expired.
let onSessionLost = () => {};

export function setSessionLostHandler(handler: () => void) {
  onSessionLost = handler;
}

async function readErrorMessage(response: Response): Promise<string> {
  if (response.status === 403) {
    return 'You do not have permission to do this.';
  }
  if (response.status >= 500) {
    return 'The server had a problem. Please try again in a moment.';
  }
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

export async function request(
  path: string,
  options?: RequestInit,
): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      // Send the session cookie, although the API runs on another port
      credentials: 'include',
    });
  } catch {
    // fetch only rejects when no response arrived at all
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  // fetch does NOT reject on 4xx/5xx, so we have to check for them ourselves
  if (!response.ok) {
    if (response.status === 401) {
      onSessionLost();
    }
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  return response;
}

export function jsonBody(method: 'POST' | 'PATCH', data: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}
