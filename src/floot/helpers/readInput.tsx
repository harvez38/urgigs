import superjson from "superjson";
import { z } from "zod";

/** Parses and validates endpoint input: the superjson body for POST, the `input` query param for GET. */
export async function readInput<S extends z.ZodTypeAny>(
  request: Request,
  schema: S
): Promise<z.infer<S>> {
  if (request.method === "GET") {
    const raw = new URL(request.url).searchParams.get("input");
    return schema.parse(raw ? superjson.parse(raw) : {});
  }
  return schema.parse(superjson.parse(await request.text()));
}