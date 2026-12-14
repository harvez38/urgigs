import Stripe from "stripe";
import { ApiError } from "../../helpers/ApiError";
import { db } from "../../helpers/db";
import { cashableShiftsQuery, getInstantStatus } from "../../helpers/instantPay";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { simulatedId } from "../../helpers/simulatedId";
import { stripeClient } from "../../helpers/stripeClient";
import { stripeConfig } from "../../helpers/stripeConfig";
import { toCents } from "../../helpers/toCents";
import { schema, OutputType } from "./instant_payout_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { expectedNet } = await readInput(request, schema);

    // One cash-out at a time per worker: lock the worker's profile row for the whole payout
    return db.transaction().execute(async (trx) => {
      const worker = await trx
        .selectFrom("workerProfiles")
        .select(["id", "payoutAccountId"])
        .where("userId", "=", user.id)
        .forUpdate()
        .executeTakeFirstOrThrow();

      const status = await getInstantStatus(user.id);
      if (!status.eligible || !status.destinationId) throw new ApiError(409, status.reason ?? "Instant Pay isn't available right now.");
      if (Math.abs(status.net - expectedNet) > 0.01) {
        throw new ApiError(409, "Your instant balance just changed. Check the new amount and try again.");
      }

      let payoutId: string;
      if (!stripeConfig().enabled) {
        payoutId = simulatedId("po");
      } else {
        try {
          const payout = await stripeClient().payouts.create(
            {
              amount: toCents(status.net),
              currency: "usd",
              method: "instant",
              destination: status.destinationId,
              metadata: { urgigs_user_id: String(user.id) },
            },
            {
              stripeAccount: worker.payoutAccountId!,
              idempotencyKey: `instant-${worker.id}-${toCents(status.net)}-${Math.floor(Date.now() / 60_000)}`,
            }
          );
          payoutId = payout.id;
        } catch (error) {
          if (error instanceof Stripe.errors.StripeError) {
            throw new ApiError(402, `Instant Pay didn't go through: ${error.message} Your money is safe and will arrive with the free standard payout.`);
          }
          throw error;
        }
      }

      const shifts = await cashableShiftsQuery(user.id).execute();
      if (shifts.length) {
        await trx
          .updateTable("shifts")
          .set({ cashedOutAt: new Date() })
          .where("id", "in", shifts.map((s) => s.id))
          .execute();
      }
      await trx
        .insertInto("instantPayouts")
        .values({ workerId: user.id, amount: status.net, fee: status.fee, payoutId })
        .execute();
      await notifyUsers(
        trx,
        [user.id],
        `⚡ Instant Pay sent: $${status.net.toFixed(2)} to ${status.destinationLabel}. It usually arrives within 30 minutes.`
      );
      return { net: status.net, fee: status.fee, destinationLabel: status.destinationLabel! } satisfies OutputType;
    });
  });
}