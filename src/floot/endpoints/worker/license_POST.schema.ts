import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { LICENSE_TYPES } from "../../helpers/licenses";

export const schema = z.object({
  licenseType: z.enum(LICENSE_TYPES),
  licenseNumber: z
    .string()
    .trim()
    .min(3, "Enter your license number")
    .max(40)
    .regex(/^[A-Za-z0-9 -]+$/, "Letters, numbers, spaces and dashes only"),
  /** Expiration date, YYYY-MM-DD. */
  expiresOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the expiration date")
    .refine((d) => new Date(`${d}T23:59:59`) > new Date(), "This license has already expired"),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Worker adds or updates a license; it goes to an admin for verification. */
export const postSaveLicense = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "worker/license", schema.parse(input), init);