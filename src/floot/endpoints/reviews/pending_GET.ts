import { db } from "../../helpers/db";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { OutputType } from "./pending_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business", "worker");
    const isEmployer = user.accountType === "business";

    const rows = await db
      .selectFrom("shifts")
      .innerJoin("businessProfiles as bp", "bp.id", "shifts.businessId")
      .innerJoin("users as w", "w.id", "shifts.workerId")
      .select(["shifts.id as shiftId", "shifts.title", "bp.companyName", "w.displayName as workerName"])
      .where("shifts.status", "=", "paid")
      .where(isEmployer ? "shifts.postedBy" : "shifts.workerId", "=", user.id)
      .where(({ not, exists, selectFrom }) =>
        not(
          exists(
            selectFrom("reviews")
              .select("reviews.id")
              .whereRef("reviews.shiftId", "=", "shifts.id")
              .where("reviews.reviewerId", "=", user.id)
          )
        )
      )
      .orderBy("shifts.endTime", "desc")
      .execute();

    return {
      pending: rows.map((r) => ({
        shiftId: r.shiftId,
        title: r.title,
        revieweeName: isEmployer ? r.workerName : r.companyName,
      })),
    } satisfies OutputType;
  });
}