import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { LICENSED_CATEGORIES, acceptedLicenses } from "../../helpers/licenses";

/**
 * Every category the app knows. Which ones businesses can actually use is switched on/off by an
 * admin (Admin → Categories, stored in disabled_categories); see settings/categories.
 */
export const SHIFT_CATEGORIES = [
  "General",
  "Hospitality",
  "Events",
  "Event Setup",
  "Retail",
  "Inventory & Stocking",
  "Warehouse",
  "Moving & Labor",
  "Food Service",
  "Cleaning",
  "Landscaping",
  "Car Wash & Detailing",
  "Fire Watch",
  "Office & Admin",
  "Delivery",
  ...(Object.keys(LICENSED_CATEGORIES) as (keyof typeof LICENSED_CATEGORIES)[]),
] as const;
export type ShiftCategory = (typeof SHIFT_CATEGORIES)[number];

/**
 * Titles that look like a licensed role. They must be posted in the matching licensed category,
 * so only workers with a verified license can claim them. Matched as whole words in the title.
 */
const LICENSED_ROLE = new RegExp(
  String.raw`\b(cna|lpn|rn|nurse|nursing|caregiver|home health|medical assistant|security (guard|officer)|armed guard|bouncer)\b`,
  "i"
);
/** Roles UrGigs doesn't support at all (no state license to verify). */
const BLOCKED_ROLE = /\b(babysit\w*|nanny|childcare|child care|daycare)\b/i;
export const LICENSED_ROLE_MESSAGE =
  "This looks like a licensed role (CNA, LPN, RN or security officer). It can only be posted in its matching licensed category, when that category is available.";
export const BLOCKED_ROLE_MESSAGE = "UrGigs can't be used for childcare or babysitting shifts.";
export const isLicensedRole = (text: string) => LICENSED_ROLE.test(text);
export const isBlockedRole = (text: string) => BLOCKED_ROLE.test(text);

export const schema = z
  .object({
    title: z.string().trim().min(1, "Role title is required").max(80),
    description: z.string().trim().min(1, "Description is required").max(2000),
    category: z.enum(SHIFT_CATEGORIES),
    hourlyRate: z.number().positive("Hourly rate must be more than $0").max(500),
    startTime: z.date(),
    endTime: z.date(),
    requirements: z.array(z.string().trim().min(1).max(60)).max(10).default([]),
    /** How many workers the shift needs. Each spot is claimed, checked in and paid separately. */
    spots: z.number().int().min(1, "At least 1 worker").max(20, "Up to 20 workers per posting").default(1),
  })
  .refine((v) => v.endTime > v.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  })
  .refine((v) => v.startTime.getTime() > Date.now() - 5 * 60_000, {
    message: "Start time must be in the future",
    path: ["startTime"],
  })
  .refine((v) => v.endTime.getTime() - v.startTime.getTime() <= 24 * 3_600_000, {
    message: "A shift can be at most 24 hours long",
    path: ["endTime"],
  })
  // Title only, so a cleaning shift "at a nursing home" in the description is still allowed
  .refine((v) => !isBlockedRole(v.title), {
    message: BLOCKED_ROLE_MESSAGE,
    path: ["title"],
  })
  .refine((v) => !isLicensedRole(v.title) || acceptedLicenses(v.category) !== null, {
    message: LICENSED_ROLE_MESSAGE,
    path: ["category"],
  });

export type InputType = z.input<typeof schema>;

export type OutputType = { shiftId: number };

export const postCreateShift = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "shifts/create", schema.parse(input), init);