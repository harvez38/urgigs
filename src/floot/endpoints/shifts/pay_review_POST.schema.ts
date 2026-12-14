import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  shiftId: z.number().int(),
  reason: z.string().trim().min(5, "Tell us what happened").max(500),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Worker asks an admin to review the hours they were paid for (when the employer paid fewer hours than they clocked). */
export const postPayReview = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/pay_review", schema.parse(input), init);