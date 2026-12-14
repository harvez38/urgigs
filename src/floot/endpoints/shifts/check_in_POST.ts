import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType, CHECK_IN_WINDOW_HOURS } from "./check_in_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { shiftId, lat, lng } = await readInput(request, schema);
    const now = new Date();

    const shift = await db
      .selectFrom("shifts")
      .select(["id", "status", "workerId", "postedBy", "title", "startTime", "endTime"])
      .where("id", "=", shiftId)
      .executeTakeFirst();
    if (!shift || shift.workerId !== user.id) throw new ApiError(404, "Shift not found.");
    if (shift.status !== "assigned") throw new ApiError(409, "You can only check in to an upcoming shift.");
    if (now.getTime() < shift.startTime.getTime() - CHECK_IN_WINDOW_HOURS * 3_600_000) {
      throw new ApiError(409, `Check-in opens ${CHECK_IN_WINDOW_HOURS} hours before the shift starts.`);
    }
    if (now > shift.endTime) throw new ApiError(409, "This shift has already ended.");

    await db.transaction().execute(async (trx) => {
      await trx
        .updateTable("shifts")
        .set({ status: "in_progress", checkInTime: now, actualLat: lat, actualLng: lng, updatedAt: now })
        .where("id", "=", shiftId)
        .where("status", "=", "assigned")
        .execute();
      await notifyUsers(trx, [shift.postedBy], `${user.displayName} checked in for "${shift.title}".`);
    });
    return { ok: true } satisfies OutputType;
  });
}