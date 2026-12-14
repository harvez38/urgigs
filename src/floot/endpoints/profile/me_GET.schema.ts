import { z } from "zod";
import { Selectable } from "kysely";
import { apiFetch } from "../../helpers/apiFetch";
import { BusinessProfiles, WorkerProfiles } from "../../helpers/schema";
import { WorkerLicenseView } from "../../helpers/licenses";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  user: { id: number; email: string; displayName: string; phone: string | null; createdAt: Date | null };
  business:
    | (Omit<Selectable<BusinessProfiles>, "paymentMethodToken" | "stripeCustomerId"> & { hasPaymentMethod: boolean })
    | null;
  worker: Omit<Selectable<WorkerProfiles>, "payoutAccountId"> | null;
  rating: { average: number; count: number };
  recentReviews: { id: number; ratingStars: number; feedbackText: string; createdAt: Date; reviewerName: string }[];
  /** Shifts this user finished and got paid for (worker) or paid out (employer). */
  gigsCompleted: number;
  /** Workers only: their licenses and verification status. */
  licenses: WorkerLicenseView[];
};

export const getMyProfile = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "profile/me", schema.parse(input), init);