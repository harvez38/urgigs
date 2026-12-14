import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postMarkNotificationsRead = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "notifications/mark_read", schema.parse(input), init);