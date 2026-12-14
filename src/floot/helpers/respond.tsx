import superjson from "superjson";
import { ZodError } from "zod";
import { ApiError } from "./ApiError";
import { NotAuthenticatedError } from "./getSetServerSession";

/**
 * Runs an endpoint body and turns its result into a superjson Response.
 * ApiError -> its status, NotAuthenticatedError -> 401, ZodError -> 400, anything else -> 500.
 */
export async function respond<T>(work: () => Promise<T>): Promise<Response> {
  const json = (body: unknown, status = 200) =>
    new Response(superjson.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  try {
    return json(await work());
  } catch (error) {
    if (error instanceof ApiError) return json({ error: error.message }, error.status);
    if (error instanceof NotAuthenticatedError) return json({ error: "Please sign in again." }, 401);
    if (error instanceof ZodError) {
      return json({ error: error.issues[0]?.message ?? "Invalid request" }, 400);
    }
    console.error("Unhandled endpoint error:", error);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}