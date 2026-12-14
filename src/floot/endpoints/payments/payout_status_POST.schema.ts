import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = { payoutsActive: boolean; released: number };

/** Re-checks the worker's Stripe account and sends any payouts that were waiting on setup. */
export const postRefreshPayoutStatus = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "payments/payout_status", schema.parse(input), init);