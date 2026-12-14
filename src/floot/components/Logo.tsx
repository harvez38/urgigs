import styles from "./Logo.module.css";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ size = "md", className }: LogoProps) {
  return (
    <div className={`${styles.logo} ${styles[size]} ${className ?? ""}`}>
      <span className={styles.mark}>U</span>
      <div>
        <span className={styles.word}>UrGigs</span>
        {size === "lg" && <p className={styles.tagline}>Find work. Find workers.</p>}
      </div>
    </div>
  );
}