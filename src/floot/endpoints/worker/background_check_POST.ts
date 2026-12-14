import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./background_check_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const updated = await trx
        .updateTable("workerProfiles")
        .set({ backgroundCheckStatus: "pending" })
        .where("userId", "=", user.id)
        .where("backgroundCheckStatus", "in", ["unsubmitted", "failed"])
        .returning("id")
        .executeTakeFirst();
      if (!updated) throw new ApiError(409, "Your background check is already submitted.");

      const admins = await trx
        .selectFrom("users")
        .select("id")
        .where((eb) => eb.or([eb("role", "=", "admin"), eb("accountType", "=", "admin")]))
        .execute();
      await notifyUsers(
        trx,
        admins.map((a) => a.id),
        `${user.displayName} submitted a background check for review.`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}