import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { ShiftView } from "../../helpers/ShiftView";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  payoutsActive: boolean;
  /** The worker started Stripe onboarding but hasn't finished it. */
  payoutSetupStarted: boolean;
  /** Worker take-home from paid shifts (workers keep 100%; the fee is paid by the employer). */
  totalPaid: number;
  /** Take-home from completed shifts the employer hasn't approved yet. */
  pendingPayout: number;
  /** Take-home from approved shifts waiting for the worker to finish payout setup. */
  awaitingSetup: number;
  history: (ShiftView & { workerPayout: number; hours: number; transferred: boolean; cashedOut: boolean })[];
};

export const getWorkerEarnings = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "worker/earnings", schema.parse(input), init);