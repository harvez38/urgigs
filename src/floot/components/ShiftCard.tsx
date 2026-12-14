import { ReactNode } from "react";
import { ShiftView } from "../helpers/ShiftView";
import { shiftPay } from "../helpers/shiftPay";
import { formatters } from "../helpers/formatters";
import { requiredLicenseLabel } from "../helpers/licenses";
import { ShiftStatusBadge } from "./ShiftStatusBadge";
import styles from "./ShiftCard.module.css";

interface ShiftCardProps {
  shift: ShiftView;
  /** Workers see the company name; employers see who claimed the shift. */
  variant: "employer" | "worker";
  onClick?: () => void;
  /** Buttons rendered at the bottom of the card. */
  actions?: ReactNode;
  className?: string;
}

export function ShiftCard({ shift, variant, onClick, actions, className }: ShiftCardProps) {
  const { hours, gross } = shiftPay(shift);
  // Before check-out the pay is an estimate from the schedule; after, it's based on clocked/approved hours
  const final = shift.hoursPaid != null || shift.hoursWorked != null;
  const license = requiredLicenseLabel(shift.category);
  return (
    <article
      className={`${styles.card} ${onClick ? styles.clickable : ""} ${className ?? ""}`}
      onClick={onClick}
      aria-label={shift.title}
    >
      <header className={styles.head}>
        <div className={styles.titles}>
          <h3 className={styles.title}>{shift.title}</h3>
          <p className={styles.sub}>
            {variant === "worker"
              ? shift.companyName
              : shift.workerName
                ? `Claimed by ${shift.workerName}`
                : shift.slotsTotal > 1
                  ? `${shift.slotsTotal - shift.slotsFilled} spot${shift.slotsTotal - shift.slotsFilled !== 1 ? "s" : ""} open`
                  : "Not claimed yet"}
            <span className={styles.dot}>·</span>
            {shift.category}
          </p>
        </div>
        <ShiftStatusBadge status={shift.status} />
      </header>

      <p className={styles.description}>{shift.description}</p>

      {(shift.requirements.length > 0 || license) && (
        <div className={styles.chips}>
          {license && <span className={`${styles.chip} ${styles.licenseChip}`}>🪪 {license} license required</span>}
          {shift.requirements.map((r) => (
            <span key={r} className={styles.chip}>{r}</span>
          ))}
        </div>
      )}

      <div className={styles.meta}>
        <div className={styles.metaLeft}>
          <span>📍 {shift.city || "On site"}</span>
          <span>{final ? "⏱" : "🕐"} {formatters.hours(hours)}{final ? (shift.hoursPaid != null ? " paid" : " worked") : ""}</span>
          {shift.slotsTotal > 1 && (
            <span className={shift.status === "open" ? styles.spots : undefined}>
              👥 {shift.slotsFilled}/{shift.slotsTotal} filled
            </span>
          )}
        </div>
        <span className={styles.rate}>
          {formatters.money(shift.hourlyRate)}
          <span className={styles.per}>/hr</span>
        </span>
      </div>

      <div className={styles.when}>
        <span>
          {formatters.day(shift.startTime)} · {formatters.time(shift.startTime)} – {formatters.time(shift.endTime)}
        </span>
        <span className={styles.total}>{final ? formatters.money(gross, 2) : `Est. ${formatters.money(gross)}`}</span>
      </div>

      {actions && (
        <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </article>
  );
}