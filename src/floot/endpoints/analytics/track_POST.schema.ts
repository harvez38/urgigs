import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  /** Random id kept in the visitor's browser, so repeat visits count as one visitor. */
  visitorId: z.string().min(8).max(64),
  path: z.string().max(300),
  referrer: z.string().max(500).optional(),
  /** ?utm_source=... from the landing URL, e.g. "facebook". */
  utmSource: z.string().max(60).optional(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

/** Public: records one page view (first-party analytics, no third parties). */
export const postTrackPageView = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "analytics/track", schema.parse(input), init);