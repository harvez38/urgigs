import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { LICENSE_INFO, LicenseType } from "../../helpers/licenses";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./license_decision_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { licenseId, decision, note } = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const license = await trx
        .updateTable("workerLicenses")
        .set({ status: decision, reviewNote: note || null, reviewedAt: new Date() })
        .where("id", "=", licenseId)
        .where("status", "=", "pending")
        .returning(["userId", "licenseType"])
        .executeTakeFirst();
      if (!license) throw new ApiError(409, "This license is no longer waiting for review.");

      const name = LICENSE_INFO[license.licenseType as LicenseType]?.short ?? "license";
      await notifyUsers(
        trx,
        [license.userId],
        decision === "verified"
          ? `🪪 Your ${name} license is verified. You can now claim ${name} shifts.`
          : `❌ Your ${name} license couldn't be verified${note ? `: ${note}` : ""}. Check the number and expiration date in your Profile and resubmit.`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}