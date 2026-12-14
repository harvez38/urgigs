import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  shiftId: z.number().int(),
  resolution: z.enum(["approve", "cancel"]),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/**
 * Disputes are raised before payment, so: approve charges the employer and pays the worker;
 * cancel closes the shift without charging the employer.
 */
export const postResolveDispute = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/resolve_dispute", schema.parse(input), init);