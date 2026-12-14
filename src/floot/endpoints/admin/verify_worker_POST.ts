import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./verify_worker_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { userId } = await readInput(request, schema);
    return db.transaction().execute(async (trx) => {
      const updated = await trx
        .updateTable("workerProfiles")
        .set({ isVerified: true })
        .where("userId", "=", userId)
        .returning("id")
        .executeTakeFirst();
      if (!updated) throw new ApiError(404, "Worker not found.");
      await notifyUsers(trx, [userId], "✅ You're now a verified UrGigs worker.");
      return { ok: true } satisfies OutputType;
    });
  });
}