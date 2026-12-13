// HTTP client for the Chat Detective backend (see /backend).
// The base URL comes from VITE_API_BASE_URL (see .env.example).

export const API_BASE_URL: string | null =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || null;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE_URL) throw new ApiError("VITE_API_BASE_URL is not set", 0);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    // The backend replies with { error: "..." }; show that message when present.
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(
      body?.error ?? `Request to ${path} failed (${response.status})`,
      response.status,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
