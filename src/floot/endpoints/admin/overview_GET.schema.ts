import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { AccountType, BackgroundCheckStatus } from "../../helpers/schema";
import { ShiftView } from "../../helpers/ShiftView";
import { LicenseType } from "../../helpers/licenses";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type AdminUserRow = {
  id: number;
  displayName: string;
  email: string;
  accountType: AccountType | null;
  createdAt: Date | null;
  isVerified: boolean | null;
  backgroundCheckStatus: BackgroundCheckStatus | null;
  /** Employers only: fee-free shifts left. */
  freeShifts: number | null;
};

export type OutputType = {
  /** Which Stripe environment is in use; "demo" means payments are simulated. */
  stripeMode: "test" | "live" | "demo";
  stats: {
    totalVolume: number;
    totalFees: number;
    totalShifts: number;
    disputedShifts: number;
    pendingChecks: number;
    pendingLicenses: number;
  };
  users: AdminUserRow[];
  transactions: (ShiftView & { gross: number; fee: number })[];
  disputes: (ShiftView & { disputeReason: string | null; disputedByName: string | null })[];
  /** Paid shifts where the worker asked for a review of the hours paid. */
  payReviews: ShiftView[];
  /** Every shift spot (newest first, up to 500), for the admin Shifts tab. */
  allShifts: ShiftView[];
  /** Worker licenses waiting for an admin to check the state lookup. */
  pendingLicenses: {
    id: number;
    userId: number;
    name: string;
    email: string;
    licenseType: LicenseType;
    licenseNumber: string;
    licenseState: string;
    expiresOn: Date;
    createdAt: Date;
  }[];
  pendingChecks: {
    userId: number;
    name: string;
    email: string;
    experienceYears: number;
    skillsTags: string[];
    rating: number;
  }[];
};

export const getAdminOverview = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "admin/overview", schema.parse(input), init);