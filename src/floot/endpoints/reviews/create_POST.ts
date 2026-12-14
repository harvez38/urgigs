import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./create_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business", "worker");
    const input = await readInput(request, schema);

    const shift = await db
      .selectFrom("shifts")
      .select(["id", "status", "postedBy", "workerId", "title"])
      .where("id", "=", input.shiftId)
      .executeTakeFirst();
    if (!shift || (shift.postedBy !== user.id && shift.workerId !== user.id)) {
      throw new ApiError(404, "Shift not found.");
    }
    if (shift.status !== "paid" || !shift.workerId) {
      throw new ApiError(409, "You can review a shift once it has been paid.");
    }
    // The reviewee is always the other party on the shift
    const revieweeId = shift.postedBy === user.id ? shift.workerId : shift.postedBy;

    return db.transaction().execute(async (trx) => {
      const inserted = await trx
        .insertInto("reviews")
        .values({
          shiftId: shift.id,
          reviewerId: user.id,
          revieweeId,
          ratingStars: input.ratingStars,
          feedbackText: input.feedbackText,
        })
        .onConflict((oc) => oc.columns(["shiftId", "reviewerId"]).doNothing())
        .returning("id")
        .executeTakeFirst();
      if (!inserted) throw new ApiError(409, "You've already reviewed this shift.");

      await notifyUsers(
        trx,
        [revieweeId],
        `⭐ You received a ${input.ratingStars}-star review for "${shift.title}".`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}