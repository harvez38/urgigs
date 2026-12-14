import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { ShiftView } from "../../helpers/ShiftView";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

/** The worker's claimed shifts that are still ahead of them or in progress. */
export type OutputType = { shifts: ShiftView[] };

export const getMyShifts = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "shifts/mine", schema.parse(input), init);