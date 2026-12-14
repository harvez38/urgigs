import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

/** publishableKey is null in demo mode (no Stripe connected): payments are simulated. */
export type OutputType = { publishableKey: string | null; mode: "test" | "live" | "demo" };

export const getPaymentsConfig = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "payments/config", schema.parse(input), init);