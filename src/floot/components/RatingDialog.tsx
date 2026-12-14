import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { Button } from "./Button";
import { Textarea } from "./Textarea";
import { useAppMutation } from "../helpers/useAppData";
import { postCreateReview } from "../endpoints/reviews/create_POST.schema";
import styles from "./RatingDialog.module.css";

const LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

interface RatingDialogProps {
  /** The shift being reviewed; null closes the dialog. */
  target: { shiftId: number; title: string; revieweeName: string } | null;
  onClose: () => void;
  className?: string;
}

export function RatingDialog({ target, onClose, className }: RatingDialogProps) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState("");
  const submit = useAppMutation(postCreateReview, "Thanks for your review!");

  const close = () => {
    setStars(0);
    setHover(0);
    setFeedback("");
    onClose();
  };

  const shown = hover || stars;

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && close()}>
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>Rate {target?.revieweeName}</DialogTitle>
          <DialogDescription>How did “{target?.title}” go?</DialogDescription>
        </DialogHeader>

        <div className={styles.stars} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={`${styles.star} ${n <= shown ? styles.on : ""}`}
              onMouseEnter={() => setHover(n)}
              onClick={() => setStars(n)}
            >
              ★
            </button>
          ))}
        </div>
        <p className={styles.label}>{LABELS[shown] || "Tap a star"}</p>

        <Textarea
          rows={3}
          placeholder="Share a few words about your experience (optional)"
          value={feedback}
          maxLength={1000}
          onChange={(e) => setFeedback(e.target.value)}
        />

        <DialogFooter>
          <Button variant="secondary" onClick={close}>
            Skip
          </Button>
          <Button
            disabled={stars === 0 || submit.isPending}
            onClick={() =>
              target &&
              submit.mutate(
                { shiftId: target.shiftId, ratingStars: stars, feedbackText: feedback },
                { onSuccess: close }
              )
            }
          >
            {submit.isPending ? "Submitting…" : "Submit Review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}