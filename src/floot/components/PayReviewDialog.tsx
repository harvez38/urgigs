import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { Button } from "./Button";
import { Textarea } from "./Textarea";
import { useAppMutation } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { postPayReview } from "../endpoints/shifts/pay_review_POST.schema";

interface PayReviewDialogProps {
  /** The paid shift to ask about; null closes the dialog. */
  shift: { id: number; title: string; hoursWorked: number | null; hoursPaid: number | null } | null;
  onClose: () => void;
}

/** Worker asks UrGigs to review a shift where the employer paid fewer hours than they clocked. */
export function PayReviewDialog({ shift, onClose }: PayReviewDialogProps) {
  const [reason, setReason] = useState("");
  const review = useAppMutation(postPayReview, "Sent. UrGigs will review your hours and let you know.");
  const close = () => {
    setReason("");
    onClose();
  };

  return (
    <Dialog open={!!shift} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report pay issue</DialogTitle>
          <DialogDescription>
            {shift && shift.hoursWorked != null && shift.hoursPaid != null
              ? `You clocked ${formatters.hours(shift.hoursWorked)} on "${shift.title}" but were paid for ${formatters.hours(shift.hoursPaid)}. An admin will check the GPS times and can pay you the difference.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          rows={4}
          maxLength={500}
          placeholder="What happened? e.g. I stayed until 5 PM as asked."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <DialogFooter>
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button
            disabled={reason.trim().length < 5 || review.isPending}
            onClick={() => shift && review.mutate({ shiftId: shift.id, reason }, { onSuccess: close })}
          >
            {review.isPending ? "Sending…" : "Send to UrGigs"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}