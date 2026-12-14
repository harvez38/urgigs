import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { CategoryStatus } from "../../helpers/categories";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  categories: CategoryStatus[];
  /** At least one licensed category (CNA, LPN, RN, Security) is switched on. */
  licensedEnabled: boolean;
};

/** Public: which shift categories are available. */
export const getCategories = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "settings/categories", schema.parse(input), init);