import { db } from "./db";

/** Base query selecting shifts as ShiftView rows (joined with company and worker names). */
export function shiftViewQuery() {
  return db
    .selectFrom("shifts")
    .innerJoin("businessProfiles as bp", "bp.id", "shifts.businessId")
    .leftJoin("users as w", "w.id", "shifts.workerId")
    .select([
      "shifts.id",
      "shifts.groupId",
      "shifts.title",
      "shifts.description",
      "shifts.category",
      "shifts.hourlyRate",
      "shifts.startTime",
      "shifts.endTime",
      "shifts.location",
      "shifts.city",
      "shifts.state",
      "shifts.slotsTotal",
      "shifts.slotsFilled",
      "shifts.status",
      "shifts.requirements",
      "shifts.checkInTime",
      "shifts.checkOutTime",
      "shifts.hoursWorked",
      "shifts.hoursPaid",
      "shifts.payReviewStatus",
      "shifts.payReviewReason",
      "shifts.feeWaived",
      "shifts.feeRate",
      "shifts.feeMin",
      "shifts.postedBy",
      "shifts.workerId",
      "bp.companyName",
      "w.displayName as workerName",
    ]);
}