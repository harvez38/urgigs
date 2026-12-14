import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ shiftId: z.number().int() });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true; hoursWorked: number };

export const postCheckOut = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/check_out", schema.parse(input), init);