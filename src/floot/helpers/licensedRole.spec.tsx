import { isBlockedRole, isLicensedRole, schema, SHIFT_CATEGORIES } from "../endpoints/shifts/create_POST.schema";
import { canWorkCategory } from "./licenses";

const base = {
  description: "Help out",
  hourlyRate: 20,
  startTime: new Date(Date.now() + 3_600_000),
  endTime: new Date(Date.now() + 5 * 3_600_000),
};

describe("licensed roles", () => {
  it("detects licensed titles", () => {
    for (const t of ["CNA needed", "LPN night shift", "RN", "Security Officer", "security guard"]) {
      expect(isLicensedRole(t)).withContext(t).toBe(true);
    }
    for (const t of ["Event Server", "Warehouse Associate", "Concierge", "Learning center setup"]) {
      expect(isLicensedRole(t)).withContext(t).toBe(false);
    }
  });

  it("always blocks childcare", () => {
    expect(isBlockedRole("Babysitter")).toBe(true);
    expect(isBlockedRole("Nanny")).toBe(true);
    expect(schema.safeParse({ ...base, title: "Nanny", category: "General" }).success).toBe(false);
  });

  it("requires a licensed category for licensed titles", () => {
    expect(schema.safeParse({ ...base, title: "CNA", category: "General" }).success).toBe(false);
    // Allowed by the schema; whether the category is switched on is checked by the server against the admin setting
    expect(schema.safeParse({ ...base, title: "CNA", category: "Healthcare – CNA" }).success).toBe(true);
  });

  it("allows fire watch and the new unlicensed categories", () => {
    expect(SHIFT_CATEGORIES).toContain("Moving & Labor");
    expect(schema.safeParse({ ...base, title: "Fire Watch", category: "Fire Watch" }).success).toBe(true);
  });
});

describe("canWorkCategory", () => {
  const end = new Date("2026-11-10T22:00:00Z");
  const lic = (licenseType: "cna" | "lpn" | "rn" | "security_d", status: "pending" | "verified" | "rejected", expires: string) => ({
    licenseType,
    status,
    expiresOn: new Date(`${expires}T00:00:00Z`),
  });

  it("lets anyone work unlicensed categories", () => {
    expect(canWorkCategory([], "Events", end)).toBe(true);
  });

  it("needs a verified, unexpired, matching license", () => {
    expect(canWorkCategory([], "Healthcare – CNA", end)).toBe(false);
    expect(canWorkCategory([lic("cna", "pending", "2027-01-01")], "Healthcare – CNA", end)).toBe(false);
    expect(canWorkCategory([lic("cna", "verified", "2027-01-01")], "Healthcare – CNA", end)).toBe(true);
    expect(canWorkCategory([lic("cna", "verified", "2026-11-01")], "Healthcare – CNA", end)).toBe(false);
    expect(canWorkCategory([lic("cna", "verified", "2026-11-10")], "Healthcare – CNA", end)).toBe(true);
  });

  it("lets higher nursing licenses cover lower roles, not the reverse", () => {
    expect(canWorkCategory([lic("rn", "verified", "2027-01-01")], "Healthcare – CNA", end)).toBe(true);
    expect(canWorkCategory([lic("cna", "verified", "2027-01-01")], "Healthcare – RN", end)).toBe(false);
    expect(canWorkCategory([lic("rn", "verified", "2027-01-01")], "Security Officer", end)).toBe(false);
  });
});
