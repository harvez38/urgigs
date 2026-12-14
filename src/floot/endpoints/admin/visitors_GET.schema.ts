import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ days: z.coerce.number().int().refine((d) => [1, 7, 30, 90].includes(d)).default(7) });

export type InputType = z.input<typeof schema>;

export type OutputType = {
  days: number;
  totals: { visitors: number; pageViews: number; signedIn: number; signups: number };
  daily: { date: string; visitors: number; views: number }[];
  sources: { source: string; visitors: number }[];
  pages: { path: string; views: number }[];
  devices: { device: string; visitors: number }[];
  /** Most recent visits, newest first. `name` is set for signed-in users. */
  recent: { visitorId: string; name: string | null; accountType: string | null; path: string; source: string | null; device: string; at: Date }[];
};

/** Admin: site visitor stats (your own admin visits are left out). */
export const getVisitors = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "admin/visitors", schema.parse(input), init);