import { Link } from "react-router-dom";
import { BookOpen, Mail } from "lucide-react";
import { SUPPORT_EMAIL, supportMailto } from "../helpers/support";
import styles from "./HelpLink.module.css";

/** Help card for profile pages: the how-to guide and a tap-to-email link to UrGigs support. */
export function HelpLink({
  subject = "UrGigs help",
  role,
  className,
}: {
  subject?: string;
  role?: "worker" | "business";
  className?: string;
}) {
  return (
    <div className={`${styles.group} ${className ?? ""}`}>
      <Link to={role ? `/guide?role=${role}` : "/guide"} className={styles.card}>
        <span className={styles.icon}>
          <BookOpen size={18} />
        </span>
        <span>
          <span className={styles.title}>How to use UrGigs</span>
          <span className={styles.email}>Step-by-step guide</span>
        </span>
      </Link>
      <a href={supportMailto(subject)} className={styles.card}>
        <span className={styles.icon}>
          <Mail size={18} />
        </span>
        <span>
          <span className={styles.title}>Need help?</span>
          <span className={styles.email}>{SUPPORT_EMAIL}</span>
        </span>
      </a>
    </div>
  );
}