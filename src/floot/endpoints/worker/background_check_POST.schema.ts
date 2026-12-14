import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Worker submits a background check; it waits for an admin to approve or reject it. */
export const postSubmitBackgroundCheck = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "worker/background_check", schema.parse(input), init);