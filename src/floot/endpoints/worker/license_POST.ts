import { db } from "../../helpers/db";
import { LICENSE_INFO } from "../../helpers/licenses";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./license_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const input = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      // Adding or changing a license always sends it back for review
      await trx
        .insertInto("workerLicenses")
        .values({
          userId: user.id,
          licenseType: input.licenseType,
          licenseNumber: input.licenseNumber.toUpperCase(),
          licenseState: "FL",
          expiresOn: input.expiresOn,
          status: "pending",
        })
        .onConflict((oc) =>
          oc.columns(["userId", "licenseType"]).doUpdateSet({
            licenseNumber: input.licenseNumber.toUpperCase(),
            expiresOn: input.expiresOn,
            status: "pending",
            reviewNote: null,
            reviewedAt: null,
          })
        )
        .execute();

      const admins = await trx
        .selectFrom("users")
        .select("id")
        .where((eb) => eb.or([eb("role", "=", "admin"), eb("accountType", "=", "admin")]))
        .execute();
      await notifyUsers(
        trx,
        admins.map((a) => a.id),
        `🪪 ${user.displayName} submitted a ${LICENSE_INFO[input.licenseType].short} license for verification.`
      );
      return { ok: true } satisfies OutputType;
    });
  });
}