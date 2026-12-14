/**
 * Licensed shift categories. A worker can claim a shift in one of these categories only with a
 * matching license that an admin has verified against the state's public records and that is
 * valid through the end of the shift. (Worker licenses only; the business running UrGigs may also
 * need its own registrations to supply licensed staff — see the owner's legal review.)
 */
export const LICENSE_TYPES = ["cna", "lpn", "rn", "security_d"] as const;
export type LicenseType = (typeof LICENSE_TYPES)[number];

export const LICENSE_INFO: Record<LicenseType, { label: string; short: string; lookupName: string; lookupUrl: string }> = {
  cna: {
    label: "Certified Nursing Assistant (CNA)",
    short: "CNA",
    lookupName: "Florida Dept. of Health license lookup",
    lookupUrl: "https://mqa-internet.doh.state.fl.us/MQASearchServices/HealthCareProviders",
  },
  lpn: {
    label: "Licensed Practical Nurse (LPN)",
    short: "LPN",
    lookupName: "Florida Dept. of Health license lookup",
    lookupUrl: "https://mqa-internet.doh.state.fl.us/MQASearchServices/HealthCareProviders",
  },
  rn: {
    label: "Registered Nurse (RN)",
    short: "RN",
    lookupName: "Florida Dept. of Health license lookup",
    lookupUrl: "https://mqa-internet.doh.state.fl.us/MQASearchServices/HealthCareProviders",
  },
  security_d: {
    label: "Security Officer (Class D)",
    short: "Class D",
    lookupName: "FDACS Division of Licensing lookup",
    lookupUrl: "https://licensing.fdacs.gov/access/individual.aspx",
  },
};

/** Licensed categories and which verified licenses can work them (higher nursing licenses can cover lower roles). */
export const LICENSED_CATEGORIES = {
  "Healthcare – CNA": ["cna", "lpn", "rn"],
  "Healthcare – LPN": ["lpn", "rn"],
  "Healthcare – RN": ["rn"],
  "Security Officer": ["security_d"],
} as const satisfies Record<string, readonly LicenseType[]>;

export type LicensedCategory = keyof typeof LICENSED_CATEGORIES;

/** Licenses accepted for a shift category, or null if the category needs no license. */
export function acceptedLicenses(category: string): readonly LicenseType[] | null {
  return (LICENSED_CATEGORIES as Record<string, readonly LicenseType[]>)[category] ?? null;
}

/** The license a category asks for, for display ("CNA license required"). */
export function requiredLicenseLabel(category: string): string | null {
  const accepted = acceptedLicenses(category);
  return accepted ? LICENSE_INFO[accepted[0]].short : null;
}

export type WorkerLicenseView = {
  id: number;
  licenseType: LicenseType;
  licenseNumber: string;
  licenseState: string;
  expiresOn: Date;
  status: "pending" | "verified" | "rejected";
  reviewNote: string | null;
};

/**
 * End of the expiry day, so a license expiring today still covers a shift that ends today.
 * Dates come from a Postgres DATE column as midnight UTC, so read them in UTC.
 */
const endOfDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59));

/** "Mar 31, 2027" for a license expiry date (stored as a calendar date). */
export const formatExpiry = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** True if the license has expired (after the end of its expiry day). */
export const isExpired = (d: Date | string) => endOfDay(new Date(d)) < new Date();

/** Whether any of the worker's licenses lets them work a shift in this category ending at `shiftEnd`. */
export function canWorkCategory(
  licenses: Pick<WorkerLicenseView, "licenseType" | "status" | "expiresOn">[],
  category: string,
  shiftEnd: Date
) {
  const accepted = acceptedLicenses(category);
  if (!accepted) return true;
  return licenses.some(
    (l) => l.status === "verified" && accepted.includes(l.licenseType) && endOfDay(new Date(l.expiresOn)) >= shiftEnd
  );
}