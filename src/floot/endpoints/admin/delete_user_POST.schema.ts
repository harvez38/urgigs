import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ userId: z.number().int() });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true; reopenedShifts: number; deletedShifts: number };

/**
 * Admin permanently deletes a worker or employer account. Refused while money is still moving
 * (a shift checked in, awaiting approval, disputed, under pay review, or pay waiting for payout setup).
 */
export const postDeleteUser = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/delete_user", schema.parse(input), init);