import { db } from "./db";
import { notifyUsers } from "./notifyUsers";
import { shiftPay } from "./shiftPay";
import { transferToWorker } from "./transferToWorker";

/** Sends a worker every payout that was waiting on them finishing Stripe setup. Returns how many went out. */
export async function releasePendingTransfers(workerId: number, payoutAccountId: string): Promise<number> {
  const pending = await db
    .selectFrom("shifts")
    .select(["id", "title", "hourlyRate", "startTime", "endTime", "chargeId", "hoursWorked", "hoursPaid"])
    .where("workerId", "=", workerId)
    .where("status", "=", "paid")
    .where("transferId", "is", null)
    .where("chargeId", "is not", null)
    .execute();

  let released = 0;
  for (const shift of pending) {
    const { workerPayout } = shiftPay(shift);
    const transferId = await transferToWorker({
      shiftId: shift.id,
      workerPayout,
      destinationAccountId: payoutAccountId,
      paymentIntentId: shift.chargeId!,
    });
    await db.updateTable("shifts").set({ transferId }).where("id", "=", shift.id).execute();
    await notifyUsers(db, [workerId], `💰 Payout sent: $${workerPayout.toFixed(2)} for "${shift.title}".`);
    released++;
  }
  return released;
}