// Shared by all API modules: sending requests and turning failures into errors.

const API_URL = 'http://localhost:3000/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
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
