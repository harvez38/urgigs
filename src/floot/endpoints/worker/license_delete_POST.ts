import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./license_delete_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { licenseType } = await readInput(request, schema);
    await db
      .deleteFrom("workerLicenses")
      .where("userId", "=", user.id)
      .where("licenseType", "=", licenseType)
      .execute();
    return { ok: true } satisfies OutputType;
  });
}