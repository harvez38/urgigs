/** Dollars (as stored in the database) to Stripe's integer cents. */
export function toCents(dollars: number): number {
  return Math.round(dollars * 100);
}