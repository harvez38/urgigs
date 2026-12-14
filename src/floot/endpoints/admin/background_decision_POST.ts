import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./background_decision_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { userId, decision } = await readInput(request, schema);
    const passed = decision === "passed";

    return db.transaction().execute(async (trx) => {
      const updated = await trx
        .updateTable("workerProfiles")
        .set(passed ? { backgroundCheckStatus: "passed", isVerified: true } : { backgroundCheckStatus: "failed" })
        .where("userId", "=", userId)
        .where("backgroundCheckStatus", "=", "pending")
        .returning("id")
        .executeTakeFirst();
      if (!updated) throw new ApiError(409, "This background check is no longer pending.");

      await notifyUsers(
        trx,
        [userId],
        passed
          ? "✅ Your background check has been approved! You are now verified."
          : "❌ Your background check was not approved. Please contact support."
      );
      return { ok: true } satisfies OutputType;
    });
  });
}