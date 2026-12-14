import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { formatters } from "../../helpers/formatters";
import { notifyUsers } from "../../helpers/notifyUsers";
import { payShift } from "../../helpers/payShift";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { payFor, scheduledHours } from "../../helpers/shiftPay";
import { schema, OutputType } from "./approve_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business");
    const input = await readInput(request, schema);

    return db.transaction().execute(async (trx) => {
      const shift = await trx
        .selectFrom("shifts")
        .select(["status", "postedBy", "hoursWorked", "hourlyRate", "startTime", "endTime"])
        .where("id", "=", input.shiftId)
        .forUpdate()
        .executeTakeFirst();
      if (!shift || shift.postedBy !== user.id) throw new ApiError(404, "Shift not found.");
      if (shift.status !== "completed") throw new ApiError(409, "Only completed shifts can be approved for payment.");

      const clocked = shift.hoursWorked ?? scheduledHours(shift);
      const hours = input.hours ?? clocked;
      if (hours <= 0) throw new ApiError(400, "Enter the hours worked before approving.");
      if (payFor(hours, shift.hourlyRate, { feeWaived: true }).employerTotal < 0.5) throw new ApiError(400, "The payment must be at least $0.50.");
      const adjusted = Math.abs(hours - clocked) > 0.001;

      await trx.updateTable("shifts").set({ hoursPaid: hours }).where("id", "=", input.shiftId).execute();
      const paid = await payShift(trx, input.shiftId);

      const pay = formatters.money(paid.workerPayout, 2);
      const adjustedNote = adjusted
        ? ` The employer changed the hours from ${formatters.hours(clocked)} to ${formatters.hours(hours)}. If that's wrong, tap "Report pay issue" in Earnings.`
        : "";
      await notifyUsers(
        trx,
        [paid.workerId],
        paid.transferred
          ? `💰 Payment released: ${pay} for "${paid.title}" (${formatters.hours(hours)}).${adjustedNote} Need it now? ⚡ Cash out instantly in Earnings.`
          : `💰 "${paid.title}" was approved: ${pay} is waiting for you. Set up payouts in Earnings to receive it.${adjustedNote}`
      );
      return {
        workerPayout: paid.workerPayout,
        hours,
        employerTotal: paid.employerTotal,
        feeWaived: paid.feeWaived,
      } satisfies OutputType;
    });
  });
}