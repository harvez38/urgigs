import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { payShift } from "../../helpers/payShift";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./resolve_dispute_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { shiftId, resolution } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const shift = await trx
        .selectFrom("shifts")
        .select(["status", "postedBy", "workerId", "title"])
        .where("id", "=", shiftId)
        .forUpdate()
        .executeTakeFirst();
      if (!shift || shift.status !== "disputed") throw new ApiError(409, "This dispute is already resolved.");

      if (resolution === "approve") {
        if (!shift.workerId) throw new ApiError(409, "This shift has no worker to pay.");
        // payShift explains a missing or declined employer card in its error message
        await payShift(trx, shiftId);
      } else {
        await trx
          .updateTable("shifts")
          .set({ status: "cancelled", updatedAt: new Date() })
          .where("id", "=", shiftId)
          .execute();
      }

      const approved = resolution === "approve";
      if (shift.workerId) {
        await notifyUsers(
          trx,
          [shift.workerId],
          approved
            ? `Dispute resolved: your payout for "${shift.title}" has been approved.`
            : `Dispute resolved: "${shift.title}" was cancelled and will not be paid.`
        );
      }
      await notifyUsers(
        trx,
        [shift.postedBy],
        approved
          ? `Dispute resolved: the worker was paid for "${shift.title}".`
          : `Dispute resolved: "${shift.title}" was cancelled. You were not charged.`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}