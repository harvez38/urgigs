import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./free_shifts_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { userId, freeShifts } = await readInput(request, schema);
    return db.transaction().execute(async (trx) => {
      const before = await trx
        .selectFrom("businessProfiles")
        .select(["id", "freeShifts"])
        .where("userId", "=", userId)
        .forUpdate()
        .executeTakeFirst();
      if (!before) throw new ApiError(404, "Business not found.");
      await trx.updateTable("businessProfiles").set({ freeShifts }).where("id", "=", before.id).execute();
      if (freeShifts > before.freeShifts) {
        await notifyUsers(
          trx,
          [userId],
          freeShifts === 1
            ? "🎁 Your next shift is on us: no UrGigs service fee. You'll only pay the worker's hourly rate."
            : `🎁 Your next ${freeShifts} shifts are on us: no UrGigs service fee. You'll only pay the workers' hourly rate.`
        );
      }
      return { freeShifts } satisfies OutputType;
    });
  });
}