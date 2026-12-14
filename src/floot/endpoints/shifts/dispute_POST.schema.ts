import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  shiftId: z.number().int(),
  reason: z.string().trim().min(1, "Tell us what went wrong").max(500),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Either party on a shift flags it for admin review. */
export const postDisputeShift = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/dispute", schema.parse(input), init);