import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { simulatedId } from "../../helpers/simulatedId";
import { stripeClient } from "../../helpers/stripeClient";
import { stripeConfig } from "../../helpers/stripeConfig";
import { schema, OutputType } from "./setup_payouts_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    await readInput(request, schema);

    const worker = await db
      .selectFrom("workerProfiles")
      .select(["id", "payoutAccountId"])
      .where("userId", "=", user.id)
      .executeTakeFirstOrThrow();

    if (!stripeConfig().enabled) {
      await db
        .updateTable("workerProfiles")
        .set({ payoutsActive: true, payoutAccountId: worker.payoutAccountId ?? simulatedId("acct") })
        .where("id", "=", worker.id)
        .execute();
      return { url: null } satisfies OutputType;
    }

    const stripe = stripeClient();
    let accountId = worker.payoutAccountId;
    if (!accountId) {
      const account = await stripe.accounts.create(
        {
          type: "express",
          country: "US",
          email: user.email,
          business_type: "individual",
          capabilities: { transfers: { requested: true } },
          // Pre-filled so workers aren't asked for a "business website" during Stripe setup
          business_profile: {
            url: "https://urgigs.com",
            product_description: "Hourly shift work (events, hospitality, warehouse and more) booked and paid through the UrGigs app.",
          },
          metadata: { worker_profile_id: String(worker.id), user_id: String(user.id) },
        },
        { idempotencyKey: `worker-${worker.id}-account` }
      );
      accountId = account.id;
      await db.updateTable("workerProfiles").set({ payoutAccountId: accountId }).where("id", "=", worker.id).execute();
    }

    // Send the worker back to the page they started from (the preview or the live app)
    const origin = request.headers.get("origin") ?? new URL(request.url).origin;
    const link = await stripe.accountLinks.create({
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${origin}/worker/earnings?stripe=refresh`,
      return_url: `${origin}/worker/earnings?stripe=return`,
    });
    return { url: link.url } satisfies OutputType;
  });
}