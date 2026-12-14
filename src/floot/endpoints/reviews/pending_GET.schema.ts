import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

/** Paid shifts the signed-in user took part in but hasn't reviewed yet. */
export type OutputType = {
  pending: { shiftId: number; title: string; revieweeName: string }[];
};

export const getPendingReviews = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "reviews/pending", schema.parse(input), init);