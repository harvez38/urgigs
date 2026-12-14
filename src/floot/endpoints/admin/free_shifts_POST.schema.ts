import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  /** The employer's user id. */
  userId: z.number().int(),
  /** How many upcoming paid shifts should skip the service fee. */
  freeShifts: z.number().int().min(0).max(20),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { freeShifts: number };

/** Admin sets how many fee-free shifts a business has left (e.g. a founding-partner offer). */
export const postSetFreeShifts = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/free_shifts", schema.parse(input), init);