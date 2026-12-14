import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ shiftId: z.number().int() });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/**
 * Admin deletes one shift (one worker spot). Refused while money is still moving on it
 * (checked in, awaiting approval, disputed, under pay review, or pay waiting to be sent).
 */
export const postDeleteShift = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/delete_shift", schema.parse(input), init);