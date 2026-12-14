import { randomBytes } from "crypto";

/** Stripe-shaped id for demo mode, e.g. simulatedId("tr") -> "tr_sim_3f9a…". */
export function simulatedId(prefix: string): string {
  return `${prefix}_sim_${randomBytes(8).toString("hex")}`;
}