import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./dispute_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business", "worker");
    const { shiftId, reason } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const shift = await trx
        .updateTable("shifts")
        .set({ status: "disputed", disputeReason: reason, disputedBy: user.id, updatedAt: new Date() })
        .where("id", "=", shiftId)
        .where((eb) => eb.or([eb("postedBy", "=", user.id), eb("workerId", "=", user.id)]))
        .where("status", "in", ["assigned", "in_progress", "completed"])
        .returning(["postedBy", "workerId", "title"])
        .executeTakeFirst();
      if (!shift) throw new ApiError(409, "This shift can't be disputed right now.");

      const otherParty = shift.postedBy === user.id ? shift.workerId : shift.postedBy;
      const admins = await trx
        .selectFrom("users")
        .select("id")
        .where((eb) => eb.or([eb("role", "=", "admin"), eb("accountType", "=", "admin")]))
        .execute();
      await notifyUsers(
        trx,
        otherParty ? [otherParty] : [],
        `🚩 "${shift.title}" was flagged for review. An admin will resolve it shortly.`
      );
      await notifyUsers(
        trx,
        admins.map((a) => a.id),
        `🚩 New dispute on "${shift.title}" from ${user.displayName}.`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}