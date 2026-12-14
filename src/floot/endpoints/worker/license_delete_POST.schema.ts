import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { LICENSE_TYPES } from "../../helpers/licenses";

export const schema = z.object({ licenseType: z.enum(LICENSE_TYPES) });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Worker removes one of their licenses. */
export const postDeleteLicense = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "worker/license_delete", schema.parse(input), init);