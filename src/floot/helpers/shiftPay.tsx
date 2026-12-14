/**
 * UrGigs' service fee, charged to the EMPLOYER on top of the shift pay. Workers keep 100% of their pay.
 * New shifts store these values when posted (shifts.fee_rate / fee_min), so a later price change never
 * alters a shift that's already posted. Shifts posted before Oct 28 2026 keep 10% with no minimum.
 */
export const PLATFORM_FEE_RATE = 0.15;
/** Minimum service fee per worker spot, so short low-pay shifts still cover Stripe's fixed costs. */
export const PLATFORM_FEE_MIN = 3;

/** Human-readable fee, e.g. "15% (min $3)". */
export const feeLabel = (rate = PLATFORM_FEE_RATE, min = PLATFORM_FEE_MIN) =>
  `${Math.round(rate * 100)}%${min > 0 ? ` (min $${min % 1 ? min.toFixed(2) : min})` : ""}`;

export type FeeTerms = {
  /** The service fee was waived (a free shift granted by an admin). */
  feeWaived?: boolean | null;
  /** Fee rate stored on the shift; defaults to the current rate. */
  feeRate?: number | null;
  /** Minimum fee stored on the shift; defaults to the current minimum. */
  feeMin?: number | null;
};

export type PayableShift = FeeTerms & {
  hourlyRate: number;
  startTime: Date | string;
  endTime: Date | string;
  /** Clocked time from GPS check-in to check-out, rounded to 15 min and capped at the scheduled length. */
  hoursWorked?: number | null;
  /** The hours the employer approved and paid (may differ from hoursWorked if they adjusted). */
  hoursPaid?: number | null;
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Scheduled length of a shift in hours. */
export const scheduledHours = (shift: { startTime: Date | string; endTime: Date | string }) =>
  (new Date(shift.endTime).getTime() - new Date(shift.startTime).getTime()) / 3_600_000;

/**
 * Pay for a given number of hours: the worker gets it all; the employer pays it plus the service fee
 * (rate × pay, but at least the minimum), unless the fee is waived. Pass `noMinimum` for top-up charges
 * (e.g. a pay-review difference) where the minimum was already charged with the original payment.
 */
export function payFor(hours: number, hourlyRate: number, terms: FeeTerms & { noMinimum?: boolean } = {}) {
  const rate = terms.feeRate ?? PLATFORM_FEE_RATE;
  const min = terms.noMinimum ? 0 : terms.feeMin ?? PLATFORM_FEE_MIN;
  const feeWaived = !!terms.feeWaived;
  const gross = round2(hours * hourlyRate);
  const fee = feeWaived || gross <= 0 ? 0 : round2(Math.max(gross * rate, min));
  return { hours, gross, fee, feeWaived, workerPayout: gross, employerTotal: round2(gross + fee) };
}

/**
 * Pay breakdown for a shift, using the best hours we know:
 * approved hours (once paid) → clocked hours (after check-out) → scheduled hours (estimate).
 */
export function shiftPay(shift: PayableShift) {
  const hours = shift.hoursPaid ?? shift.hoursWorked ?? scheduledHours(shift);
  return payFor(hours, shift.hourlyRate, shift);
}

/** Clocked hours: from check-in (or the start time, if they checked in early) to check-out, rounded to 15 min, capped at the scheduled length. */
export function clockedHours(shift: { startTime: Date; endTime: Date; checkInTime: Date | null }, checkOut: Date) {
  const from = Math.max(shift.startTime.getTime(), shift.checkInTime?.getTime() ?? shift.startTime.getTime());
  const raw = Math.max(0, (checkOut.getTime() - from) / 3_600_000);
  const rounded = Math.round(raw * 4) / 4;
  return Math.min(rounded, scheduledHours(shift));
}
