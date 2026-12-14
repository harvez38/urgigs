import { ReactNode } from "react";
import styles from "./InfoRows.module.css";

interface InfoRowsProps {
  title: string;
  action?: ReactNode;
  rows: [label: string, value: ReactNode][];
  className?: string;
}

/** A titled card of label/value rows (account info, business details, etc.). */
export function InfoRows({ title, action, rows, className }: InfoRowsProps) {
  return (
    <section className={`${styles.card} ${className ?? ""}`}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {action}
      </div>
      <dl className={styles.rows}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}