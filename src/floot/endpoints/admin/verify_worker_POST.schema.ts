import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ userId: z.number().int() });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postVerifyWorker = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/verify_worker", schema.parse(input), init);