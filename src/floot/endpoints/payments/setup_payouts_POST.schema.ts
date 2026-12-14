import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

/** url: Stripe's hosted Express onboarding page. null in demo mode, where payouts are activated instantly. */
export type OutputType = { url: string | null };

export const postSetupPayouts = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "payments/setup_payouts", schema.parse(input), init);