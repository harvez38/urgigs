import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ shiftId: z.number().int() });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postClaimShift = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/claim", schema.parse(input), init);