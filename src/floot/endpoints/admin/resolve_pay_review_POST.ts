import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { formatters } from "../../helpers/formatters";
import { notifyUsers } from "../../helpers/notifyUsers";
import { payDifference } from "../../helpers/payDifference";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./resolve_pay_review_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { shiftId, resolution } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const shift = await trx
        .selectFrom("shifts")
        .select(["title", "postedBy", "workerId", "payReviewStatus"])
        .where("id", "=", shiftId)
        .forUpdate()
        .executeTakeFirst();
      if (!shift || shift.payReviewStatus !== "open") throw new ApiError(409, "This pay review is already resolved.");

      if (resolution === "pay_difference") {
        const { extraPay, missingHours } = await payDifference(trx, shiftId);
        await notifyUsers(trx, shift.workerId ? [shift.workerId] : [], `✅ Pay review approved: ${formatters.money(extraPay, 2)} more for "${shift.title}" is on its way.`);
        await notifyUsers(trx, [shift.postedBy], `🧾 Pay review on "${shift.title}": UrGigs added ${formatters.hours(missingHours)} the worker clocked. Your card was charged for the difference.`);
      } else {
        await trx.updateTable("shifts").set({ payReviewStatus: "kept" }).where("id", "=", shiftId).execute();
        await notifyUsers(trx, shift.workerId ? [shift.workerId] : [], `Pay review closed: the hours paid for "${shift.title}" stand.`);
      }
      return { ok: true } satisfies OutputType;
    });
  });
}