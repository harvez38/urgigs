import Stripe from "stripe";
import { Transaction } from "kysely";
import { ApiError } from "./ApiError";
import { DB } from "./schema";
import { payFor } from "./shiftPay";
import { simulatedId } from "./simulatedId";
import { stripeClient } from "./stripeClient";
import { stripeConfig } from "./stripeConfig";
import { toCents } from "./toCents";

/**
 * Pays a worker for hours they clocked but the employer didn't approve (after an admin pay review):
 * charges the employer's saved card for the missing hours + the percentage fee and transfers the missing pay to the worker.
 * Call inside a transaction that locked the shift row. Returns the extra worker pay.
 */
export async function payDifference(trx: Transaction<DB>, shiftId: number) {
  const shift = await trx
    .selectFrom("shifts")
    .innerJoin("businessProfiles as bp", "bp.id", "shifts.businessId")
    .leftJoin("workerProfiles as wp", "wp.userId", "shifts.workerId")
    .select([
      "shifts.id",
      "shifts.title",
      "shifts.hourlyRate",
      "shifts.hoursWorked",
      "shifts.hoursPaid",
      "shifts.feeWaived",
      "shifts.feeRate",
      "shifts.feeMin",
      "bp.stripeCustomerId",
      "bp.paymentMethodToken",
      "wp.payoutAccountId",
      "wp.payoutsActive",
    ])
    .where("shifts.id", "=", shiftId)
    .executeTakeFirstOrThrow();
  const missingHours = (shift.hoursWorked ?? 0) - (shift.hoursPaid ?? 0);
  if (missingHours <= 0) throw new ApiError(409, "There's no unpaid time on this shift.");
  // The minimum fee was already charged with the original payment, so the top-up is percentage only.
  const diff = payFor(missingHours, shift.hourlyRate, { ...shift, noMinimum: true });
  if (diff.employerTotal < 0.5) throw new ApiError(409, "The difference is under Stripe's $0.50 minimum.");

  let chargeId: string;
  let transferId: string;
  if (!stripeConfig().enabled) {
    chargeId = simulatedId("pi");
    transferId = simulatedId("tr");
  } else {
    if (!shift.stripeCustomerId || !shift.paymentMethodToken) throw new ApiError(409, "The employer has no saved card.");
    if (!shift.payoutsActive || !shift.payoutAccountId) throw new ApiError(409, "The worker hasn't finished payout setup yet.");
    const stripe = stripeClient();
    let pi: Stripe.PaymentIntent;
    try {
      pi = await stripe.paymentIntents.create(
        {
          amount: toCents(diff.employerTotal),
          currency: "usd",
          customer: shift.stripeCustomerId,
          payment_method: shift.paymentMethodToken,
          off_session: true,
          confirm: true,
          description: `UrGigs pay adjustment: ${shift.title}`,
          transfer_group: `shift_${shift.id}`,
          metadata: { shift_id: String(shift.id), kind: "pay_review_difference" },
        },
        { idempotencyKey: `shift-${shift.id}-difference-charge` }
      );
    } catch (error) {
      if (error instanceof Stripe.errors.StripeCardError) throw new ApiError(402, `The employer's card was declined: ${error.message}`);
      throw error;
    }
    if (pi.status !== "succeeded") throw new ApiError(402, "The employer's card needs extra confirmation.");
    const charge = typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id;
    const transfer = await stripe.transfers.create(
      {
        amount: toCents(diff.workerPayout),
        currency: "usd",
        destination: shift.payoutAccountId,
        transfer_group: `shift_${shift.id}`,
        ...(charge ? { source_transaction: charge } : {}),
        metadata: { shift_id: String(shift.id), kind: "pay_review_difference" },
      },
      { idempotencyKey: `shift-${shift.id}-difference-transfer` }
    );
    chargeId = pi.id;
    transferId = transfer.id;
  }

  await trx
    .updateTable("shifts")
    .set({
      hoursPaid: shift.hoursWorked,
      payReviewStatus: "paid_difference",
      extraChargeId: chargeId,
      extraTransferId: transferId,
      updatedAt: new Date(),
    })
    .where("id", "=", shift.id)
    .execute();
  return { extraPay: diff.workerPayout, missingHours, title: shift.title };
}