import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  eligible: boolean;
  reason: string | null;
  available: number;
  fee: number;
  net: number;
  destinationLabel: string | null;
  feeLabel: string;
};

/** What the worker can cash out instantly right now, and the fee. */
export const getInstantPay = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "payments/instant", schema.parse(input), init);