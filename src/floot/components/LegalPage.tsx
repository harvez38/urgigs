import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { homePathFor } from "../helpers/homePathFor";
import { Logo } from "./Logo";
import styles from "./LegalPage.module.css";

/** Shared layout for the public Privacy Policy and Terms of Service pages. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const { authState } = useAuth();
  const signedIn = authState.type === "authenticated";
  return (
    <div className={styles.page}>
      <Helmet>
        <title>{title} · UrGigs</title>
      </Helmet>
      <header className={styles.top}>
        <Link to={signedIn ? homePathFor(authState.user) : "/"} className={styles.back}>
          <ArrowLeft size={18} /> {signedIn ? "Back to the app" : "Home"}
        </Link>
        <Logo size="sm" />
      </header>
      <main className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.updated}>Last updated {updated}</p>
        <div className={styles.body}>{children}</div>
        <p className={styles.links}>
          <Link to="/terms">Terms of Service</Link> · <Link to="/privacy">Privacy Policy</Link> ·{" "}
          <Link to="/guide">Guide</Link>
        </p>
      </main>
    </div>
  );
}
