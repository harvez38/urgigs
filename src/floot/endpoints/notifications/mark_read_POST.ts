import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./mark_read_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request);
    await readInput(request, schema);
    await db
      .updateTable("notifications")
      .set({ isRead: true })
      .where("recipientId", "=", user.id)
      .where("isRead", "=", false)
      .execute();
    return { ok: true } satisfies OutputType;
  });
}