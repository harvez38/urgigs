import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = { url: string };

/** One-time link to the worker's Stripe Express dashboard (balance, payouts, bank details). */
export const postPayoutDashboardLink = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "payments/payout_dashboard", schema.parse(input), init);