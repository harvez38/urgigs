import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { stripeClient } from "../../helpers/stripeClient";
import { stripeConfig } from "../../helpers/stripeConfig";
import { schema, OutputType } from "./payout_dashboard_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    await readInput(request, schema);
    if (!stripeConfig().enabled) throw new ApiError(409, "The Stripe dashboard isn't available in demo mode.");
    const worker = await db
      .selectFrom("workerProfiles")
      .select(["payoutAccountId", "payoutsActive"])
      .where("userId", "=", user.id)
      .executeTakeFirstOrThrow();
    if (!worker.payoutAccountId || !worker.payoutsActive) {
      throw new ApiError(409, "Finish payout setup first.");
    }
    const link = await stripeClient().accounts.createLoginLink(worker.payoutAccountId);
    return { url: link.url } satisfies OutputType;
  });
}