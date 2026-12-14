import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { releasePendingTransfers } from "../../helpers/releasePendingTransfers";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { stripeClient } from "../../helpers/stripeClient";
import { stripeConfig } from "../../helpers/stripeConfig";
import { schema, OutputType } from "./payout_status_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    await readInput(request, schema);

    const worker = await db
      .selectFrom("workerProfiles")
      .select(["id", "payoutAccountId", "payoutsActive"])
      .where("userId", "=", user.id)
      .executeTakeFirstOrThrow();
    if (!stripeConfig().enabled) return { payoutsActive: worker.payoutsActive, released: 0 } satisfies OutputType;
    if (!worker.payoutAccountId) return { payoutsActive: false, released: 0 } satisfies OutputType;

    const account = await stripeClient().accounts.retrieve(worker.payoutAccountId);
    const payoutsActive = account.capabilities?.transfers === "active";
    await db.updateTable("workerProfiles").set({ payoutsActive }).where("id", "=", worker.id).execute();

    const released = payoutsActive ? await releasePendingTransfers(user.id, worker.payoutAccountId) : 0;
    return { payoutsActive, released } satisfies OutputType;
  });
}