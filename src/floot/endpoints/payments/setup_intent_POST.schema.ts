import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = { clientSecret: string };

/** Starts saving a card: returns a Stripe SetupIntent secret for Stripe Elements. */
export const postCreateSetupIntent = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "payments/setup_intent", schema.parse(input), init);