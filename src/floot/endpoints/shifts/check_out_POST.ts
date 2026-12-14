import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { formatters } from "../../helpers/formatters";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { clockedHours } from "../../helpers/shiftPay";
import { schema, OutputType } from "./check_out_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { shiftId } = await readInput(request, schema);
    const now = new Date();

    return db.transaction().execute(async (trx) => {
      const current = await trx
        .selectFrom("shifts")
        .select(["startTime", "endTime", "checkInTime"])
        .where("id", "=", shiftId)
        .where("workerId", "=", user.id)
        .where("status", "=", "in_progress")
        .forUpdate()
        .executeTakeFirst();
      if (!current) throw new ApiError(409, "You can only check out of a shift you're checked in to.");

      const hoursWorked = clockedHours(current, now);
      const shift = await trx
        .updateTable("shifts")
        .set({ status: "completed", checkOutTime: now, hoursWorked, updatedAt: now })
        .where("id", "=", shiftId)
        .returning(["postedBy", "title"])
        .executeTakeFirstOrThrow();

      await notifyUsers(
        trx,
        [shift.postedBy],
        `${user.displayName} checked out of "${shift.title}" after ${formatters.hours(hoursWorked)}. Review the hours and approve payment.`
      );
      return { ok: true, hoursWorked } satisfies OutputType;
    });
  });
}