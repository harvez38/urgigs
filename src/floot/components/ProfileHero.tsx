import { ReactNode } from "react";
import styles from "./ProfileHero.module.css";

interface ProfileHeroProps {
  name: string;
  email: string;
  badge?: ReactNode;
  stats?: { label: string; value: ReactNode }[];
  className?: string;
}

export function ProfileHero({ name, email, badge, stats, className }: ProfileHeroProps) {
  return (
    <section className={`${styles.card} ${className ?? ""}`}>
      <div className={styles.top}>
        <span className={styles.avatar}>{name.charAt(0).toUpperCase()}</span>
        <div className={styles.who}>
          <h2 className={styles.name}>{name}</h2>
          <p className={styles.email}>{email}</p>
          {badge}
        </div>
      </div>
      {stats && stats.length > 0 && (
        <div className={styles.stats}>
          {stats.map((s) => (
            <div key={s.label} className={styles.stat}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}