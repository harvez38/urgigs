import { db } from "./db";
import { SHIFT_CATEGORIES } from "../endpoints/shifts/create_POST.schema";
import { acceptedLicenses } from "./licenses";

export type CategoryStatus = { name: string; enabled: boolean; licensed: boolean };

/** Every category with its admin on/off state. Server only. */
export async function categoryStatuses(): Promise<CategoryStatus[]> {
  const disabled = new Set((await db.selectFrom("disabledCategories").select("category").execute()).map((r) => r.category));
  return SHIFT_CATEGORIES.map((name) => ({
    name,
    enabled: !disabled.has(name),
    licensed: acceptedLicenses(name) !== null,
  }));
}

/** Whether businesses can post in this category right now. Server only. */
export async function isCategoryEnabled(category: string) {
  const row = await db.selectFrom("disabledCategories").select("category").where("category", "=", category).executeTakeFirst();
  return !row;
}