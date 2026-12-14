import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  shiftId: z.number().int(),
  ratingStars: z.number().int().min(1, "Pick a star rating").max(5),
  feedbackText: z.string().trim().max(1000).default(""),
});

export type InputType = z.input<typeof schema>;

export type OutputType = { ok: true };

export const postCreateReview = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "reviews/create", schema.parse(input), init);