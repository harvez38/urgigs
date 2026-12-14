import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

/** `expectedNet` is what the worker saw on screen; the payout is refused if the amount changed. */
export const schema = z.object({ expectedNet: z.number().positive() });

export type InputType = z.infer<typeof schema>;

export type OutputType = { net: number; fee: number; destinationLabel: string };

export const postInstantPayout = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "payments/instant_payout", schema.parse(input), init);