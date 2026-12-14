import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./update_business_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business");
    const { phone, ...profile } = await readInput(request, schema);
    await db.transaction().execute(async (trx) => {
      await trx.updateTable("businessProfiles").set(profile).where("userId", "=", user.id).execute();
      await trx
        .updateTable("users")
        .set({ phone: phone || null, updatedAt: new Date() })
        .where("id", "=", user.id)
        .execute();
    });
    return { ok: true } satisfies OutputType;
  });
}