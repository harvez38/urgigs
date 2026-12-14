import { db } from "../../helpers/db";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { shiftPay } from "../../helpers/shiftPay";
import { shiftViewQuery } from "../../helpers/shiftViewQuery";
import { OutputType } from "./earnings_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const [profile, shifts] = await Promise.all([
      db
        .selectFrom("workerProfiles")
        .select(["payoutsActive", "payoutAccountId"])
        .where("userId", "=", user.id)
        .executeTakeFirst(),
      shiftViewQuery()
        .select(["shifts.transferId", "shifts.cashedOutAt"])
        .where("shifts.workerId", "=", user.id)
        .where("shifts.status", "in", ["completed", "paid"])
        .orderBy("shifts.startTime", "desc")
        .execute(),
    ]);

    const history = shifts.map(({ transferId, cashedOutAt, ...s }) => {
      const { hours, workerPayout } = shiftPay(s);
      return { ...s, hours, workerPayout, transferred: !!transferId, cashedOut: !!cashedOutAt };
    });
    const sum = (rows: typeof history) => rows.reduce((acc, s) => acc + s.workerPayout, 0);
    const paid = history.filter((s) => s.status === "paid");

    return {
      payoutsActive: profile?.payoutsActive ?? false,
      payoutSetupStarted: !!profile?.payoutAccountId && !profile.payoutsActive,
      totalPaid: sum(paid.filter((s) => s.transferred)),
      pendingPayout: sum(history.filter((s) => s.status === "completed")),
      awaitingSetup: sum(paid.filter((s) => !s.transferred)),
      history,
    } satisfies OutputType;
  });
}