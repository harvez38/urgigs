import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./pay_review_POST.schema";

/** How long after payment a worker can ask for a pay review. */
const REVIEW_WINDOW_DAYS = 14;

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { shiftId, reason } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const shift = await trx
        .selectFrom("shifts")
        .select(["id", "title", "postedBy", "status", "hoursWorked", "hoursPaid", "payReviewStatus", "updatedAt"])
        .where("id", "=", shiftId)
        .where("workerId", "=", user.id)
        .forUpdate()
        .executeTakeFirst();
      if (!shift || shift.status !== "paid") throw new ApiError(404, "Paid shift not found.");
      if (shift.payReviewStatus) throw new ApiError(409, "You've already asked for a review of this shift.");
      if (shift.hoursWorked == null || shift.hoursPaid == null || shift.hoursPaid >= shift.hoursWorked) {
        throw new ApiError(409, "You were paid for all the hours you clocked on this shift.");
      }
      if (Date.now() - shift.updatedAt.getTime() > REVIEW_WINDOW_DAYS * 86_400_000) {
        throw new ApiError(409, `Pay reviews must be requested within ${REVIEW_WINDOW_DAYS} days.`);
      }

      await trx
        .updateTable("shifts")
        .set({ payReviewStatus: "open", payReviewReason: reason })
        .where("id", "=", shiftId)
        .execute();

      const admins = await trx
        .selectFrom("users")
        .select("id")
        .where((eb) => eb.or([eb("role", "=", "admin"), eb("accountType", "=", "admin")]))
        .execute();
      await notifyUsers(trx, admins.map((a) => a.id), `🧾 Pay review requested by ${user.displayName} on "${shift.title}".`);
      await notifyUsers(trx, [shift.postedBy], `🧾 ${user.displayName} asked UrGigs to review the hours paid for "${shift.title}".`);
      return { ok: true } satisfies OutputType;
    });
  });
}