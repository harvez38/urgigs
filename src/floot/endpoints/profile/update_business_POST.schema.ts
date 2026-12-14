import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(120),
  industry: z.string().trim().max(80),
  description: z.string().trim().max(1000),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  state: z.string().trim().max(40),
  zipCode: z.string().trim().max(15),
  phone: z.string().trim().max(30),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postUpdateBusinessProfile = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "profile/update_business", schema.parse(input), init);