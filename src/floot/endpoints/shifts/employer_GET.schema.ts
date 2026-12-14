import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { ShiftView } from "../../helpers/ShiftView";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = { shifts: ShiftView[] };

export const getEmployerShifts = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "shifts/employer", schema.parse(input), init);