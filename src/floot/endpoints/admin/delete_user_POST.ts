import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./delete_user_POST.schema";

const MONEY_IN_FLIGHT = ["in_progress", "completed", "disputed"] as const;

export async function handle(request: Request) {
  return respond(async () => {
    const admin = await requireAccount(request, "admin");
    const { userId } = await readInput(request, schema);
    if (userId === admin.id) throw new ApiError(400, "You can't delete your own admin account.");

    return db.transaction().execute(async (trx) => {
      const user = await trx
        .selectFrom("users")
        .select(["id", "displayName", "role", "accountType"])
        .where("id", "=", userId)
        .forUpdate()
        .executeTakeFirst();
      if (!user) throw new ApiError(404, "User not found.");
      if (user.role === "admin" || user.accountType === "admin") throw new ApiError(400, "Admin accounts can't be deleted here.");

      // Shifts this user works or posted, where money is still moving
      const busy = await trx
        .selectFrom("shifts")
        .select(["title", "status"])
        .where((eb) => eb.or([eb("workerId", "=", userId), eb("postedBy", "=", userId)]))
        .where((eb) =>
          eb.or([
            eb("status", "in", [...MONEY_IN_FLIGHT]),
            eb("payReviewStatus", "=", "open"),
            // Approved and charged, but the worker's pay hasn't been sent yet (waiting on payout setup)
            eb.and([eb("status", "=", "paid"), eb("chargeId", "is not", null), eb("transferId", "is", null)]),
          ])
        )
        .limit(3)
        .execute();
      if (busy.length) {
        throw new ApiError(
          409,
          `${user.displayName} still has money in progress (${busy.map((b) => `"${b.title}"`).join(", ")}). Approve, resolve or pay those shifts first, then delete.`
        );
      }

      let reopened = 0;
      let deletedShifts = 0;
      if (user.accountType === "worker") {
        // Give their upcoming claimed spots back to other workers
        const freed = await trx
          .updateTable("shifts")
          .set({ workerId: null, status: "open", updatedAt: new Date() })
          .where("workerId", "=", userId)
          .where("status", "=", "assigned")
          .returning(["postedBy", "title"])
          .execute();
        reopened = freed.length;
        for (const f of freed) {
          await notifyUsers(trx, [f.postedBy], `⚠️ A worker's account was removed, so your "${f.title}" spot is open again.`);
        }
      } else {
        // Their postings are deleted with the account; tell any worker who had claimed one
        const claimed = await trx
          .selectFrom("shifts")
          .select(["workerId", "title"])
          .where("postedBy", "=", userId)
          .where("status", "=", "assigned")
          .where("workerId", "is not", null)
          .execute();
        for (const c of claimed) {
          await notifyUsers(trx, [c.workerId!], `❌ Your "${c.title}" shift was cancelled because the business is no longer on UrGigs.`);
        }
        const count = await trx
          .selectFrom("shifts")
          .select((eb) => eb.fn.countAll<string>().as("n"))
          .where("postedBy", "=", userId)
          .executeTakeFirstOrThrow();
        deletedShifts = Number(count.n);
      }

      // Profiles, sessions, notifications, reviews, licenses and (for employers) their shifts cascade
      await trx.deleteFrom("users").where("id", "=", userId).execute();
      return { ok: true, reopenedShifts: reopened, deletedShifts } satisfies OutputType;
    });
  });
}