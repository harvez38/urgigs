import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { stillClaimable } from "../../helpers/claimable";
import { acceptedLicenses, canWorkCategory, LICENSE_INFO, LicenseType, WorkerLicenseView } from "../../helpers/licenses";
import { schema, OutputType } from "./claim_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { shiftId } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const listing = await trx
        .selectFrom("shifts")
        .select(["groupId", "category", "endTime"])
        .where("id", "=", shiftId)
        .executeTakeFirst();
      if (!listing) throw new ApiError(404, "Shift not found.");

      // Licensed categories: the worker needs a verified, unexpired matching license
      const accepted = acceptedLicenses(listing.category);
      if (accepted) {
        const licenses = await trx
          .selectFrom("workerLicenses")
          .select(["licenseType", "status", "expiresOn"])
          .where("userId", "=", user.id)
          .execute();
        if (!canWorkCategory(licenses as Pick<WorkerLicenseView, "licenseType" | "status" | "expiresOn">[], listing.category, listing.endTime)) {
          const name = LICENSE_INFO[accepted[0] as LicenseType].short;
          throw new ApiError(
            403,
            `This shift requires a verified ${name} license that's valid through the shift. Add it in your Profile; UrGigs verifies it with the state.`
          );
        }
      }

      const already = await trx
        .selectFrom("shifts")
        .select("id")
        .where("groupId", "=", listing.groupId)
        .where("workerId", "=", user.id)
        .where("status", "!=", "cancelled")
        .executeTakeFirst();
      if (already) throw new ApiError(409, "You already have a spot on this shift.");

      // Take any open spot of this posting. SKIP LOCKED lets two workers claim two spots at the same moment.
      const spot = await trx
        .selectFrom("shifts")
        .select("id")
        .where("groupId", "=", listing.groupId)
        .where("status", "=", "open")
        .where(stillClaimable)
        .orderBy("id", "asc")
        .limit(1)
        .forUpdate()
        .skipLocked()
        .executeTakeFirst();
      if (!spot) throw new ApiError(409, "All spots on this shift have been filled.");

      const shift = await trx
        .updateTable("shifts")
        .set({ workerId: user.id, status: "assigned", updatedAt: new Date() })
        .where("id", "=", spot.id)
        .where("status", "=", "open")
        .returning(["postedBy", "title", "startTime", "slotsTotal"])
        .executeTakeFirst();
      if (!shift) throw new ApiError(409, "This shift is no longer available.");

      const filled = await trx
        .selectFrom("shifts")
        .select((eb) => eb.fn.countAll<string>().as("n"))
        .where("groupId", "=", listing.groupId)
        .where("status", "not in", ["open", "cancelled"])
        .executeTakeFirstOrThrow();
      const spots = shift.slotsTotal > 1 ? ` (${Number(filled.n)} of ${shift.slotsTotal} spots filled)` : "";

      await notifyUsers(
        trx,
        [shift.postedBy],
        `Shift Filled! ${user.displayName} claimed your ${shift.title} shift${spots}.`,
        `UrGigs Alert: Your ${shift.title} shift on ${shift.startTime.toLocaleDateString("en-US")} has been claimed by ${user.displayName}${spots}!`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}