import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  shiftId: z.number().int(),
  /** pay_difference: charge the employer and pay the worker for the missing hours. keep: the paid hours stand. */
  resolution: z.enum(["pay_difference", "keep"]),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postResolvePayReview = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/resolve_pay_review", schema.parse(input), init);