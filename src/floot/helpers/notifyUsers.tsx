import { Kysely, Transaction } from "kysely";
import { DB } from "./schema";

/**
 * Creates an in-app notification for each user. If `sms` is given it is also "sent" as a text —
 * SMS is simulated for now (logged to the server log), ready to swap for Twilio.
 */
export async function notifyUsers(
  executor: Kysely<DB> | Transaction<DB>,
  userIds: number[],
  message: string,
  sms?: string
) {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;
  await executor
    .insertInto("notifications")
    .values(ids.map((recipientId) => ({ recipientId, message })))
    .execute();

  if (sms) {
    const recipients = await executor
      .selectFrom("users")
      .select(["id", "phone"])
      .where("id", "in", ids)
      .where("phone", "is not", null)
      .execute();
    for (const r of recipients) {
      console.log(`[Simulated SMS to ${r.phone}]: ${sms}`);
    }
  }
}