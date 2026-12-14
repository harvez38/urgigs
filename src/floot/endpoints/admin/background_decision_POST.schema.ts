import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  userId: z.number().int(),
  decision: z.enum(["passed", "failed"]),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postBackgroundDecision = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/background_decision", schema.parse(input), init);