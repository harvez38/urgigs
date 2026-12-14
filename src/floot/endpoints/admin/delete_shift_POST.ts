import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { formatters } from "../../helpers/formatters";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./delete_shift_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { shiftId } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const shift = await trx
        .selectFrom("shifts")
        .select(["id", "groupId", "title", "status", "workerId", "postedBy", "startTime", "payReviewStatus", "chargeId", "transferId"])
        .where("id", "=", shiftId)
        .forUpdate()
        .executeTakeFirst();
      if (!shift) throw new ApiError(404, "Shift not found.");

      if (shift.status === "in_progress") throw new ApiError(409, "The worker is checked in on this shift. Wait until they check out, then approve or dispute it.");
      if (shift.status === "completed") throw new ApiError(409, "This shift is waiting for the employer to approve and pay. Resolve it before deleting.");
      if (shift.status === "disputed") throw new ApiError(409, "This shift is disputed. Resolve the dispute first.");
      if (shift.payReviewStatus === "open") throw new ApiError(409, "This shift has an open pay review. Resolve it first.");
      if (shift.status === "paid" && shift.chargeId && !shift.transferId) {
        throw new ApiError(409, "The worker's pay for this shift hasn't been sent yet (waiting on their payout setup).");
      }

      const when = `${formatters.day(shift.startTime)}`;
      if (shift.status === "assigned" && shift.workerId) {
        await notifyUsers(trx, [shift.workerId], `❌ Your "${shift.title}" shift on ${when} was cancelled by UrGigs.`);
      }
      if (shift.status === "open" || shift.status === "assigned") {
        await notifyUsers(trx, [shift.postedBy], `🗑️ UrGigs removed a spot from your "${shift.title}" shift on ${when}.`);
      }

      await trx.deleteFrom("shifts").where("id", "=", shift.id).execute();

      // Keep the posting's spot count in line with the spots that are left
      const left = await trx
        .selectFrom("shifts")
        .select((eb) => eb.fn.countAll<string>().as("n"))
        .where("groupId", "=", shift.groupId)
        .executeTakeFirstOrThrow();
      if (Number(left.n) > 0) {
        await trx.updateTable("shifts").set({ slotsTotal: Number(left.n) }).where("groupId", "=", shift.groupId).execute();
      }
      return { ok: true } satisfies OutputType;
    });
  });
}