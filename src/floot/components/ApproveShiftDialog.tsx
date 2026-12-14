import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { Button } from "./Button";
import { Spinner } from "./Spinner";
import { useAppMutation, useMyProfile } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { feeLabel, payFor, scheduledHours } from "../helpers/shiftPay";
import { ShiftView } from "../helpers/ShiftView";
import { postApproveShift } from "../endpoints/shifts/approve_POST.schema";
import styles from "./ApproveShiftDialog.module.css";

interface ApproveShiftDialogProps {
  /** The completed shift to approve; null closes the dialog. */
  shift: ShiftView | null;
  onClose: () => void;
}

/**
 * Employer reviews the worker's clocked hours before paying. Hours default to the GPS check-in → check-out time
 * (rounded to 15 min) and can be adjusted in 15-minute steps, e.g. for a forgotten check-out or overtime.
 */
export function ApproveShiftDialog({ shift, onClose }: ApproveShiftDialogProps) {
  const clocked = shift ? shift.hoursWorked ?? scheduledHours(shift) : 0;
  const scheduled = shift ? scheduledHours(shift) : 0;
  const [hours, setHours] = useState(clocked);
  useEffect(() => setHours(clocked), [shift?.id, clocked]);
  const profile = useMyProfile();
  const freeShift = !!shift?.feeWaived || (profile.data?.business?.freeShifts ?? 0) > 0;

  const approve = useAppMutation(
    postApproveShift,
    (o) =>
      `Worker paid ${formatters.money(o.workerPayout, 2)} for ${formatters.hours(o.hours)} · ${formatters.money(o.employerTotal, 2)} charged to your card${
        o.feeWaived ? " (🎁 no service fee)" : ""
      }`
  );

  if (!shift) return null;
  const pay = payFor(hours, shift.hourlyRate, { ...shift, feeWaived: freeShift });
  const adjusted = Math.abs(hours - clocked) > 0.001;
  const step = (delta: number) => setHours((h) => Math.min(24, Math.max(0.25, Math.round((h + delta) * 4) / 4)));

  return (
    <Dialog open={!!shift} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={styles.dialog}>
        <DialogHeader>
          <DialogTitle>Approve & Pay</DialogTitle>
          <DialogDescription>
            {shift.title} · {shift.workerName ?? "Worker"}
          </DialogDescription>
        </DialogHeader>

        <dl className={styles.times}>
          <div><dt>Scheduled</dt><dd>{formatters.time(shift.startTime)} – {formatters.time(shift.endTime)} ({formatters.hours(scheduled)})</dd></div>
          <div><dt>Checked in</dt><dd>{shift.checkInTime ? formatters.time(shift.checkInTime) : "—"}</dd></div>
          <div><dt>Checked out</dt><dd>{shift.checkOutTime ? formatters.time(shift.checkOutTime) : "—"}</dd></div>
          <div><dt>Clocked</dt><dd className={styles.strong}>{formatters.hours(clocked)}</dd></div>
        </dl>

        <div className={styles.hoursBox}>
          <p className={styles.label}>Hours to pay</p>
          <div className={styles.stepper}>
            <Button variant="outline" size="icon-md" aria-label="15 minutes less" onClick={() => step(-0.25)} disabled={hours <= 0.25}>
              <Minus size={16} />
            </Button>
            <span className={styles.hoursValue}>{formatters.hours(hours)}</span>
            <Button variant="outline" size="icon-md" aria-label="15 minutes more" onClick={() => step(0.25)} disabled={hours >= 24}>
              <Plus size={16} />
            </Button>
          </div>
          {adjusted ? (
            <p className={styles.note}>
              You changed the clocked {formatters.hours(clocked)}. The worker will be told and can ask UrGigs to review it.{" "}
              <button type="button" className={styles.reset} onClick={() => setHours(clocked)}>Reset</button>
            </p>
          ) : (
            <p className={styles.hint}>Adjust only if the clock-out was missed or they stayed late.</p>
          )}
        </div>

        <dl className={styles.rows}>
          <div><dt>Worker pay ({formatters.hours(hours)} × {formatters.money(shift.hourlyRate)})</dt><dd>{formatters.money(pay.gross, 2)}</dd></div>
          {freeShift ? (
            <div><dt>UrGigs service fee · 🎁 free shift</dt><dd>Waived</dd></div>
          ) : (
            <div><dt>UrGigs service fee ({feeLabel(shift.feeRate, shift.feeMin)})</dt><dd>{formatters.money(pay.fee, 2)}</dd></div>
          )}
          <div className={styles.total}><dt>Charged to your card</dt><dd>{formatters.money(pay.employerTotal, 2)}</dd></div>
        </dl>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            disabled={approve.isPending || pay.employerTotal < 0.5}
            onClick={() => approve.mutate({ shiftId: shift.id, hours }, { onSuccess: onClose })}
          >
            {approve.isPending ? <><Spinner size="sm" /> Paying…</> : `✓ Pay ${formatters.money(pay.employerTotal, 2)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}