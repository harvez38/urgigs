import Stripe from "stripe";
import { stripeClient } from "./stripeClient";
import { toCents } from "./toCents";

/**
 * Sends a worker their share of a charged shift. `source_transaction` ties the transfer to the
 * employer's charge, so it goes out even before those funds settle in the platform balance.
 * The idempotency key makes retries safe: a shift is only ever transferred once.
 */
export async function transferToWorker(params: {
  shiftId: number;
  workerPayout: number;
  destinationAccountId: string;
  paymentIntentId: string;
}): Promise<string> {
  const stripe = stripeClient();
  const pi = await stripe.paymentIntents.retrieve(params.paymentIntentId);
  const chargeId = typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id;
  const transfer: Stripe.Transfer = await stripe.transfers.create(
    {
      amount: toCents(params.workerPayout),
      currency: "usd",
      destination: params.destinationAccountId,
      transfer_group: `shift_${params.shiftId}`,
      ...(chargeId ? { source_transaction: chargeId } : {}),
      metadata: { shift_id: String(params.shiftId) },
    },
    { idempotencyKey: `shift-${params.shiftId}-transfer` }
  );
  return transfer.id;
}