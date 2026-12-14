import { useState } from "react";
import { Zap } from "lucide-react";
import { useAppMutation, useInstantPay } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { postInstantPayout } from "../endpoints/payments/instant_payout_POST.schema";
import { Button } from "./Button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { Skeleton } from "./Skeleton";
import { Spinner } from "./Spinner";
import styles from "./InstantPayCard.module.css";

/** "⚡ Instant Pay" on the worker's Wallet: cash out approved pay to a debit card now, for a small fee. */
export function InstantPayCard({ className }: { className?: string }) {
  const { data, isFetching } = useInstantPay();
  const [confirming, setConfirming] = useState(false);
  const cashOut = useAppMutation(postInstantPayout, (o) => `⚡ ${formatters.money(o.net, 2)} is on its way to ${o.destinationLabel}`);

  if (!data) return isFetching ? <Skeleton className={styles.skeleton} /> : null;

  return (
    <section className={`${styles.card} ${data.eligible ? styles.ready : ""} ${className ?? ""}`}>
      <div className={styles.head}>
        <span className={styles.icon}><Zap size={18} /></span>
        <div className={styles.grow}>
          <p className={styles.title}>Instant Pay</p>
          <p className={styles.text}>
            {data.eligible
              ? `${formatters.money(data.available, 2)} ready to cash out now`
              : data.reason}
          </p>
        </div>
        {data.eligible && (
          <Button size="sm" onClick={() => setConfirming(true)}>
            Cash out
          </Button>
        )}
      </div>
      <p className={styles.fine}>
        Standard payouts are free and arrive in about 2 business days. Instant Pay arrives in minutes for a {data.feeLabel} fee.
      </p>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cash out instantly?</DialogTitle>
            <DialogDescription>Usually arrives within 30 minutes, even on weekends.</DialogDescription>
          </DialogHeader>
          <dl className={styles.rows}>
            <div><dt>Approved pay</dt><dd>{formatters.money(data.available, 2)}</dd></div>
            <div><dt>Instant Pay fee</dt><dd>−{formatters.money(data.fee, 2)}</dd></div>
            <div className={styles.totalRow}><dt>You receive</dt><dd>{formatters.money(data.net, 2)}</dd></div>
            <div><dt>Sent to</dt><dd>{data.destinationLabel}</dd></div>
          </dl>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirming(false)}>Not now</Button>
            <Button
              disabled={cashOut.isPending}
              onClick={() =>
                cashOut.mutate({ expectedNet: data.net }, { onSettled: () => setConfirming(false) })
              }
            >
              {cashOut.isPending ? <><Spinner size="sm" /> Sending…</> : `Cash out ${formatters.money(data.net, 2)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}