import { ShiftStatus } from "./schema";

/** A shift as the UI shows it: the shift row plus the company and worker names. */
export type ShiftView = {
  id: number;
  /** Shared by every spot of the same posting (a shift needing 3 workers = 3 rows, one groupId). */
  groupId: string;
  title: string;
  description: string;
  category: string;
  hourlyRate: number;
  startTime: Date;
  endTime: Date;
  location: string;
  city: string;
  state: string;
  slotsTotal: number;
  slotsFilled: number;
  status: ShiftStatus;
  requirements: string[];
  checkInTime: Date | null;
  checkOutTime: Date | null;
  /** Clocked hours (set at check-out). */
  hoursWorked: number | null;
  /** Hours the employer approved and paid. */
  hoursPaid: number | null;
  /** Worker asked an admin to review the paid hours: open → paid_difference | kept. */
  payReviewStatus: string | null;
  payReviewReason: string | null;
  /** The service fee was waived on this shift (a free shift). */
  feeWaived: boolean;
  /** Service fee terms locked in when the shift was posted. */
  feeRate: number;
  feeMin: number;
  postedBy: number;
  workerId: number | null;
  companyName: string;
  workerName: string | null;
};