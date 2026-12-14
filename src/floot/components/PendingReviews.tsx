import { useState } from "react";
import { usePendingReviews } from "../helpers/useAppData";
import { RatingDialog } from "./RatingDialog";
import styles from "./PendingReviews.module.css";

/** Banner listing paid shifts the user still needs to rate, with the rating dialog. */
export function PendingReviews({ className }: { className?: string }) {
  const { data } = usePendingReviews();
  const [target, setTarget] = useState<{ shiftId: number; title: string; revieweeName: string } | null>(null);
  const pending = data?.pending ?? [];

  return (
    <>
      {pending.length > 0 && (
        <section className={`${styles.banner} ${className ?? ""}`} data-testid="pending-reviews-banner">
          <p className={styles.heading}>
            <span>⭐</span> {pending.length} shift{pending.length > 1 ? "s" : ""} awaiting your review
          </p>
          <div className={styles.list}>
            {pending.slice(0, 3).map((p) => (
              <button key={p.shiftId} type="button" className={styles.item} onClick={() => setTarget(p)}>
                <span className={styles.itemTitle}>
                  {p.title} <span className={styles.who}>· {p.revieweeName}</span>
                </span>
                <span className={styles.rate}>Rate →</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <RatingDialog target={target} onClose={() => setTarget(null)} />
    </>
  );
}