import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  shiftId: z.number().int(),
  /** Hours to pay, in 15-minute steps. Omit to pay the worker's clocked hours. */
  hours: z
    .number()
    .min(0.25, "At least 15 minutes")
    .max(24, "At most 24 hours")
    .refine((h) => Number.isInteger(h * 4), "Use 15-minute steps")
    .optional(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { workerPayout: number; hours: number; employerTotal: number; feeWaived: boolean };

/** Employer approves a completed shift (optionally adjusting the hours); the card is charged and the worker paid. */
export const postApproveShift = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/approve", schema.parse(input), init);