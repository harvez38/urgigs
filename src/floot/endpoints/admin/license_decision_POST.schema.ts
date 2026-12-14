import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  licenseId: z.number().int(),
  decision: z.enum(["verified", "rejected"]),
  /** Shown to the worker when rejected, e.g. "Number not found in DOH records". */
  note: z.string().trim().max(200).optional(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Admin verifies or rejects a worker's license after checking the state's public lookup. */
export const postLicenseDecision = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/license_decision", schema.parse(input), init);