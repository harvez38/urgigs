import { db } from "../../helpers/db";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { OutputType } from "./list_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request);
    const [notifications, unread] = await Promise.all([
      db
        .selectFrom("notifications")
        .selectAll()
        .where("recipientId", "=", user.id)
        .orderBy("createdAt", "desc")
        .orderBy("id", "desc")
        .limit(50)
        .execute(),
      db
        .selectFrom("notifications")
        .select(({ fn }) => fn.countAll<number>().as("count"))
        .where("recipientId", "=", user.id)
        .where("isRead", "=", false)
        .executeTakeFirstOrThrow(),
    ]);
    return { notifications, unreadCount: Number(unread.count) } satisfies OutputType;
  });
}