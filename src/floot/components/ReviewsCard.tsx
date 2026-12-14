import { formatters } from "../helpers/formatters";
import { StarRating } from "./StarRating";
import styles from "./ReviewsCard.module.css";

interface ReviewsCardProps {
  title: string;
  rating: { average: number; count: number };
  reviews: { id: number; ratingStars: number; feedbackText: string; createdAt: Date; reviewerName: string }[];
  className?: string;
}

export function ReviewsCard({ title, rating, reviews, className }: ReviewsCardProps) {
  return (
    <section className={`${styles.card} ${className ?? ""}`}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.count}>
          {rating.count} review{rating.count !== 1 ? "s" : ""}
        </span>
      </div>
      {rating.count === 0 ? (
        <p className={styles.none}>No reviews yet. Ratings appear here after your first paid shift.</p>
      ) : (
        <>
          <div className={styles.summary}>
            <span className={styles.big}>{rating.average.toFixed(1)}</span>
            <div>
              <StarRating rating={rating.average} size="md" />
              <p className={styles.caption}>
                Average from {rating.count} review{rating.count !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <div className={styles.list}>
            {reviews.map((r) => (
              <div key={r.id} className={styles.review}>
                <div className={styles.reviewHead}>
                  <StarRating rating={r.ratingStars} />
                  <span className={styles.meta}>
                    {r.reviewerName} · {r.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
                {r.feedbackText && <p className={styles.text}>{r.feedbackText}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}