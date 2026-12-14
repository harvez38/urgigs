import Stripe from "stripe";
import { Transaction } from "kysely";
import { ApiError } from "./ApiError";
import { DB } from "./schema";
import { shiftPay } from "./shiftPay";
import { simulatedId } from "./simulatedId";
import { stripeClient } from "./stripeClient";
import { stripeConfig } from "./stripeConfig";
import { toCents } from "./toCents";
import { transferToWorker } from "./transferToWorker";

/**
 * Charges the employer's saved card for the shift pay plus UrGigs' service fee (skipped if the business
 * has a free shift from an admin, which this uses up) and, if the worker
 * has finished Stripe payout setup, transfers them their full pay. If the worker hasn't
 * set up payouts yet the shift is still marked paid; the transfer is sent once they finish setup
 * (see releasePendingTransfers). Call inside a transaction that has locked the shift row.
 * In demo mode (no Stripe connected) the charge and payout are simulated and always succeed.
 */
export async function payShift(trx: Transaction<DB>, shiftId: number) {
  const shift = await trx
    .selectFrom("shifts")
    .innerJoin("businessProfiles as bp", "bp.id", "shifts.businessId")
    .leftJoin("workerProfiles as wp", "wp.userId", "shifts.workerId")
    .select([
      "shifts.id",
      "shifts.title",
      "shifts.workerId",
      "shifts.hourlyRate",
      "shifts.startTime",
      "shifts.endTime",
      "shifts.chargeId",
      "shifts.hoursWorked",
      "shifts.hoursPaid",
      "shifts.feeWaived",
      "shifts.feeRate",
      "shifts.feeMin",
      "bp.id as businessProfileId",
      "bp.companyName",
      "bp.stripeCustomerId",
      "bp.paymentMethodToken",
      "wp.payoutAccountId",
      "wp.payoutsActive",
    ])
    .where("shifts.id", "=", shiftId)
    .executeTakeFirstOrThrow();
  if (!shift.workerId) throw new ApiError(409, "This shift has no worker to pay.");

  // Lock the business row so two approvals at once can't both use the same free shift.
  const business = await trx
    .selectFrom("businessProfiles")
    .select("freeShifts")
    .where("id", "=", shift.businessProfileId)
    .forUpdate()
    .executeTakeFirstOrThrow();
  const usesFreeShift = !shift.feeWaived && business.freeShifts > 0;
  const feeWaived = shift.feeWaived || usesFreeShift;
  const pay = shiftPay({ ...shift, feeWaived });

  const markWaived = async () => {
    if (!usesFreeShift) return;
    await trx.updateTable("shifts").set({ feeWaived: true }).where("id", "=", shift.id).execute();
    await trx
      .updateTable("businessProfiles")
      .set((eb) => ({ freeShifts: eb("freeShifts", "-", 1) }))
      .where("id", "=", shift.businessProfileId)
      .execute();
  };

  if (!stripeConfig().enabled) {
    await trx
      .updateTable("shifts")
      .set({ status: "paid", chargeId: simulatedId("pi"), transferId: simulatedId("tr"), updatedAt: new Date() })
      .where("id", "=", shift.id)
      .execute();
    await markWaived();
    return { ...pay, workerId: shift.workerId, title: shift.title, transferred: true };
  }

  if (!shift.stripeCustomerId || !shift.paymentMethodToken) {
    throw new ApiError(409, "Add a payment method in your Profile before approving payment.");
  }

  const stripe = stripeClient();

  let paymentIntent: Stripe.PaymentIntent;
  try {
    paymentIntent = await stripe.paymentIntents.create(
      {
        amount: toCents(pay.employerTotal),
        currency: "usd",
        customer: shift.stripeCustomerId,
        payment_method: shift.paymentMethodToken,
        off_session: true,
        confirm: true,
        description: `UrGigs shift: ${shift.title}`,
        transfer_group: `shift_${shift.id}`,
        metadata: { shift_id: String(shift.id), fee_waived: String(feeWaived) },
      },
      { idempotencyKey: `shift-${shift.id}-charge-${toCents(pay.employerTotal)}` }
    );
  } catch (error) {
    if (error instanceof Stripe.errors.StripeCardError) {
      throw new ApiError(402, `Your card was declined: ${error.message} Update your payment method and try again.`);
    }
    throw error;
  }
  if (paymentIntent.status !== "succeeded") {
    throw new ApiError(402, "The payment needs extra confirmation. Update your payment method and try again.");
  }

  let transferId: string | null = null;
  if (shift.payoutsActive && shift.payoutAccountId) {
    transferId = await transferToWorker({
      shiftId: shift.id,
      workerPayout: pay.workerPayout,
      destinationAccountId: shift.payoutAccountId,
      paymentIntentId: paymentIntent.id,
    });
  }

  await trx
    .updateTable("shifts")
    .set({ status: "paid", chargeId: paymentIntent.id, transferId, updatedAt: new Date() })
    .where("id", "=", shift.id)
    .execute();
  await markWaived();

  return { ...pay, workerId: shift.workerId, title: shift.title, transferred: !!transferId };
}