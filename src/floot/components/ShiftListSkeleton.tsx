import { Skeleton } from "./Skeleton";
import styles from "./ShiftListSkeleton.module.css";

export function ShiftListSkeleton({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={`${styles.list} ${className ?? ""}`}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={styles.card} />
      ))}
    </div>
  );
}