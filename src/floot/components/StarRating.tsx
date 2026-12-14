import { formatters } from "../helpers/formatters";
import styles from "./StarRating.module.css";

interface StarRatingProps {
  rating: number;
  /** Shows the number next to the stars, e.g. 4.8 */
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Read-only amber stars. A rating of 0 means "no reviews yet". */
export function StarRating({ rating, showValue, size = "sm", className }: StarRatingProps) {
  return (
    <span className={`${styles.rating} ${styles[size]} ${className ?? ""}`}>
      <span className={styles.stars} aria-label={`${rating} out of 5 stars`}>
        {formatters.stars(rating)}
      </span>
      {showValue && <span className={styles.value}>{rating > 0 ? rating.toFixed(1) : "New"}</span>}
    </span>
  );
}