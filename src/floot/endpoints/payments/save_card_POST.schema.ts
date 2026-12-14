import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.union([
  // Real Stripe: finish saving after Stripe Elements confirmed the SetupIntent
  z.object({ setupIntentId: z.string().startsWith("seti_") }),
  // Demo mode: only the last four digits ever leave the browser
  z.object({ demoLastFour: z.string().regex(/^\d{4}$/, "Invalid card") }),
]);

export type InputType = z.infer<typeof schema>;

export type OutputType = { lastFour: string; brand: string };

export const postSaveCard = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "payments/save_card", schema.parse(input), init);