import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { Button } from "./Button";
import { Textarea } from "./Textarea";
import { useAppMutation } from "../helpers/useAppData";
import { postDisputeShift } from "../endpoints/shifts/dispute_POST.schema";

interface DisputeDialogProps {
  /** The shift being disputed; null closes the dialog. */
  shift: { id: number; title: string } | null;
  onClose: () => void;
  className?: string;
}

export function DisputeDialog({ shift, onClose, className }: DisputeDialogProps) {
  const [reason, setReason] = useState("");
  const dispute = useAppMutation(postDisputeShift, "Dispute flagged. An admin will review it.");

  const close = () => {
    setReason("");
    onClose();
  };

  return (
    <Dialog open={!!shift} onOpenChange={(open) => !open && close()}>
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>🚩 Flag Dispute</DialogTitle>
          <DialogDescription>
            “{shift?.title}” will be put on hold until an admin resolves it. Payment won't be released in the meantime.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          rows={4}
          placeholder="What went wrong?"
          value={reason}
          maxLength={500}
          onChange={(e) => setReason(e.target.value)}
        />
        <DialogFooter>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!reason.trim() || dispute.isPending}
            onClick={() => shift && dispute.mutate({ shiftId: shift.id, reason }, { onSuccess: close })}
          >
            {dispute.isPending ? "Flagging…" : "Flag Dispute"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}