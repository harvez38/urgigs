import superjson from "superjson";

/** Typed client for this app's endpoints. GET input travels as a superjson `input` query param. */
export async function apiFetch<T>(
  method: "GET" | "POST",
  route: string,
  input?: unknown,
  init?: RequestInit
): Promise<T> {
  const url =
    method === "GET" && input !== undefined
      ? `/api/${route}?input=${encodeURIComponent(superjson.stringify(input))}`
      : `/api/${route}`;
  const result = await fetch(url, {
    method,
    ...init,
    body: method === "POST" ? superjson.stringify(input ?? {}) : undefined,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
  });
  const text = await result.text();
  if (!result.ok) {
    let message = "Request failed";
    try {
      message = superjson.parse<{ error?: string }>(text).error ?? message;
    } catch {
      // non-JSON error body; keep the generic message
    }
    throw new Error(message);
  }
  return superjson.parse<T>(text);
}