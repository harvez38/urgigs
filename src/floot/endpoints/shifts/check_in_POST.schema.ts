import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

/** Check-in opens this many hours before the shift starts. */
export const CHECK_IN_WINDOW_HOURS = 12;

export const schema = z.object({
  shiftId: z.number().int(),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postCheckIn = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/check_in", schema.parse(input), init);