import Stripe from "stripe";
import { db } from "./db";
import { shiftPay } from "./shiftPay";
import { stripeClient } from "./stripeClient";
import { stripeConfig } from "./stripeConfig";

/**
 * Instant Pay: a worker can cash out approved pay to their debit card in minutes for a small fee,
 * instead of waiting ~2 business days for the free standard payout. This is the ONLY fee workers pay.
 *
 * Real mode: Stripe Instant Payouts on the worker's Express account. UrGigs' fee is collected by Stripe
 * as an application fee set in the Stripe Dashboard (Connect → Platform pricing → Instant Payouts) —
 * set it to match INSTANT_FEE below. Demo mode: simulated with INSTANT_FEE.
 */
export const INSTANT_FEE = { rate: 0.015, minimum: 0.99 };

/** Worker-facing description of the fee, e.g. "1.5% (min $0.99)". */
export const INSTANT_FEE_LABEL = `${INSTANT_FEE.rate * 100}% (min $${INSTANT_FEE.minimum.toFixed(2)})`;

/** Paid shifts stay instant-eligible this long; after that the free standard payout has already sent them. */
const STANDARD_PAYOUT_DAYS = 2;

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const demoInstantFee = (amount: number) => round2(Math.max(INSTANT_FEE.minimum, amount * INSTANT_FEE.rate));

export type InstantStatus = {
  eligible: boolean;
  /** Why the worker can't cash out right now (null when they can). */
  reason: string | null;
  /** Gross amount that can be paid out instantly. */
  available: number;
  fee: number;
  /** What lands on the card: available minus fee. */
  net: number;
  /** e.g. "Visa •••• 4242" */
  destinationLabel: string | null;
  destinationId: string | null;
};

const none = (reason: string): InstantStatus => ({
  eligible: false,
  reason,
  available: 0,
  fee: 0,
  net: 0,
  destinationLabel: null,
  destinationId: null,
});

/** Approved, transferred shifts not yet cashed out and still inside the standard-payout window. */
export function cashableShiftsQuery(workerId: number) {
  return db
    .selectFrom("shifts")
    .select(["id", "hourlyRate", "startTime", "endTime", "hoursWorked", "hoursPaid"])
    .where("workerId", "=", workerId)
    .where("status", "=", "paid")
    .where("transferId", "is not", null)
    .where("cashedOutAt", "is", null)
    .where("updatedAt", ">", new Date(Date.now() - STANDARD_PAYOUT_DAYS * 86_400_000));
}

export async function getInstantStatus(workerId: number): Promise<InstantStatus> {
  const worker = await db
    .selectFrom("workerProfiles")
    .select(["payoutsActive", "payoutAccountId"])
    .where("userId", "=", workerId)
    .executeTakeFirst();
  if (!worker?.payoutsActive || !worker.payoutAccountId) return none("Set up payouts first to use Instant Pay.");

  if (!stripeConfig().enabled) {
    const shifts = await cashableShiftsQuery(workerId).execute();
    const available = round2(shifts.reduce((acc, s) => acc + shiftPay(s).workerPayout, 0));
    if (available <= 0) return none("No approved pay waiting. Cash out right after your next approved shift.");
    const fee = demoInstantFee(available);
    if (available <= fee) return none(`Instant Pay needs more than $${fee.toFixed(2)} waiting.`);
    return {
      eligible: true,
      reason: null,
      available,
      fee,
      net: round2(available - fee),
      destinationLabel: "Debit card •••• 4242 (demo)",
      destinationId: "card_demo",
    };
  }

  const stripe = stripeClient();
  const accountId = worker.payoutAccountId;
  const externals = await stripe.accounts.listExternalAccounts(accountId, { limit: 10 });
  const instantDest = externals.data.find((e) =>
    ((e as Stripe.Card | Stripe.BankAccount).available_payout_methods ?? []).includes("instant")
  ) as (Stripe.Card | Stripe.BankAccount) | undefined;
  if (!instantDest) {
    return none("Add a debit card in your Stripe payout settings (tap Stripe above) to use Instant Pay.");
  }

  const balance = await stripe.balance.retrieve(
    { expand: ["instant_available.net_available"] },
    { stripeAccount: accountId }
  );
  type NetEntry = { amount: number; destination: string };
  const usd = (balance.instant_available ?? []).find((b) => b.currency === "usd") as
    | (Stripe.Balance.InstantAvailable & { net_available?: NetEntry[] })
    | undefined;
  const gross = (usd?.amount ?? 0) / 100;
  const netEntry = usd?.net_available?.find((n) => n.destination === instantDest.id);
  const net = (netEntry?.amount ?? usd?.amount ?? 0) / 100;
  if (gross <= 0 || net < 0.5) {
    return none("No approved pay waiting. Cash out right after your next approved shift.");
  }

  const label =
    instantDest.object === "card"
      ? `${(instantDest as Stripe.Card).brand} •••• ${instantDest.last4}`
      : `${(instantDest as Stripe.BankAccount).bank_name ?? "Bank"} •••• ${instantDest.last4}`;
  return {
    eligible: true,
    reason: null,
    available: round2(gross),
    fee: round2(gross - net),
    net: round2(net),
    destinationLabel: label,
    destinationId: instantDest.id,
  };
}