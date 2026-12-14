import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { SHIFT_CATEGORIES } from "../shifts/create_POST.schema";

export const schema = z.object({
  category: z.enum(SHIFT_CATEGORIES),
  enabled: z.boolean(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { category: string; enabled: boolean };

/** Admin switches a shift category on or off for businesses. Already-posted shifts aren't affected. */
export const postToggleCategory = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "admin/category_toggle", schema.parse(input), init);