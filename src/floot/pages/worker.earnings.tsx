import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ExternalLink, RefreshCw } from "lucide-react";
import { useAppMutation, useWorkerEarnings } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { openExternal } from "../helpers/openExternal";
import { toast } from "../helpers/toast";
import { useStripePromise } from "../helpers/useStripePromise";
import { postSetupPayouts } from "../endpoints/payments/setup_payouts_POST.schema";
import { postRefreshPayoutStatus } from "../endpoints/payments/payout_status_POST.schema";
import { postPayoutDashboardLink } from "../endpoints/payments/payout_dashboard_POST.schema";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { InstantPayCard } from "../components/InstantPayCard";
import { PayReviewDialog } from "../components/PayReviewDialog";
import { PageHeader } from "../components/PageHeader";
import { Skeleton } from "../components/Skeleton";
import { Spinner } from "../components/Spinner";
import styles from "./worker.earnings.module.css";

export default function WorkerEarningsPage() {
  const { data, isFetching, error, refetch } = useWorkerEarnings();
  const [params, setParams] = useSearchParams();
  const { demo } = useStripePromise();
  const [reviewing, setReviewing] = useState<{ id: number; title: string; hoursWorked: number | null; hoursPaid: number | null } | null>(null);
  const setup = useAppMutation(postSetupPayouts);
  const dashboard = useAppMutation(postPayoutDashboardLink);
  const refresh = useAppMutation(postRefreshPayoutStatus, (o) =>
    o.payoutsActive
      ? o.released
        ? `Payouts active. ${o.released} waiting payout${o.released > 1 ? "s" : ""} sent!`
        : "Payouts are active"
      : "Stripe still needs a few details. Finish setup to get paid."
  );
  const { mutate: refreshStatus } = refresh;

  // Coming back from Stripe onboarding (?stripe=return): re-check the account once
  const checked = useRef(false);
  useEffect(() => {
    if (params.get("stripe") && !checked.current) {
      checked.current = true;
      refreshStatus({});
      const next = new URLSearchParams(params);
      next.delete("stripe");
      setParams(next, { replace: true });
    }
  }, [params, setParams, refreshStatus]);

  const startSetup = () => {
    if (demo) {
      setup.mutate({}, { onSuccess: () => toast.success("Payouts set up (demo mode)") });
      return;
    }
    const tab = openExternal();
    setup.mutate({}, { onSuccess: (o) => (o.url ? tab.go(o.url) : tab.cancel()), onError: () => tab.cancel() });
  };
  const openDashboard = () => {
    const tab = openExternal();
    dashboard.mutate({}, { onSuccess: (o) => tab.go(o.url), onError: () => tab.cancel() });
  };

  if (isFetching && !data) {
    return (
      <div className={styles.stack}>
        <Skeleton className={styles.skeletonSm} />
        <Skeleton className={styles.skeletonLg} />
        <Skeleton className={styles.skeletonLg} />
      </div>
    );
  }
  if (error || !data) {
    return (
      <EmptyState
        icon="⚠️"
        title="Couldn't load earnings"
        description={error?.message ?? ""}
        action={<Button variant="outline" onClick={() => refetch()}>Try again</Button>}
      />
    );
  }

  const pendingCount = data.history.filter((s) => s.status === "completed").length;
  const paidCount = data.history.filter((s) => s.status === "paid" && s.transferred).length;

  return (
    <>
      <Helmet>
        <title>Wallet & Earnings · UrGigs</title>
      </Helmet>
      <PageHeader title="Wallet & Earnings" subtitle="Track your income and payouts" />
      <div className={styles.stack}>
        {data.payoutsActive ? (
          <div className={`${styles.payout} ${styles.payoutOn}`}>
            <span className={styles.payoutIcon}>💳</span>
            <div className={styles.grow}>
              <p className={styles.payoutTitle}>✓ Payouts active{demo ? "" : " via Stripe"}</p>
              <p className={styles.payoutText}>{demo ? "Demo mode: payouts are simulated" : "Payments go straight to your bank"}</p>
            </div>
            {!demo && (
              <Button size="sm" variant="outline" disabled={dashboard.isPending} onClick={openDashboard}>
                <ExternalLink size={14} /> Stripe
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.payout}>
            <span className={styles.payoutIcon}>🏦</span>
            <div className={styles.grow}>
              <p className={styles.payoutTitle}>{data.payoutSetupStarted ? "Finish payout setup" : "Direct Payouts"}</p>
              <p className={styles.payoutText}>
                {data.payoutSetupStarted
                  ? "Stripe still needs a few details before you can be paid."
                  : "Connect your bank with Stripe to get paid for your shifts"}
              </p>
            </div>
            <div className={styles.payoutActions}>
              <Button size="sm" disabled={setup.isPending} onClick={startSetup}>
                {setup.isPending ? <Spinner size="sm" /> : data.payoutSetupStarted ? "Continue" : "Set up"}
              </Button>
              {data.payoutSetupStarted && (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Check payout status"
                  disabled={refresh.isPending}
                  onClick={() => refreshStatus({})}
                >
                  <RefreshCw size={14} /> Check
                </Button>
              )}
            </div>
          </div>
        )}

        {data.awaitingSetup > 0 && (
          <div className={styles.awaiting}>
            <p className={styles.awaitingTitle}>{formatters.money(data.awaitingSetup, 2)} is waiting for you</p>
            <p className={styles.totalSub}>Employers approved your shifts. Finish payout setup and it's sent automatically.</p>
          </div>
        )}

        <div className={styles.total}>
          <p className={styles.totalLabel}>Total Paid Out</p>
          <p className={styles.totalValue}>{formatters.money(data.totalPaid, 2)}</p>
          <p className={styles.totalSub}>
            From {paidCount} gig{paidCount !== 1 ? "s" : ""} · you keep 100% of your pay
          </p>
        </div>

        {data.payoutsActive && <InstantPayCard />}

        {data.pendingPayout > 0 && (
          <div className={styles.pending}>
            <div>
              <p className={styles.pendingLabel}>Pending Approval</p>
              <p className={styles.pendingValue}>{formatters.money(data.pendingPayout, 2)}</p>
              <p className={styles.totalSub}>
                {pendingCount} shift{pendingCount !== 1 ? "s" : ""} awaiting employer approval
              </p>
            </div>
            <span className={styles.hourglass}>⏳</span>
          </div>
        )}

        <h2 className={styles.ledgerTitle}>Earnings Ledger</h2>
        {data.history.length === 0 ? (
          <EmptyState icon="💰" title="No earnings yet" description="Complete gigs to start earning. Your earnings ledger will appear here." />
        ) : (
          <div className={styles.ledger}>
            {data.history.map((s) => (
              <div key={s.id} className={styles.entry}>
                <div className={styles.grow}>
                  <p className={styles.entryTitle}>{s.title}</p>
                  <p className={styles.entryMeta}>{s.companyName}</p>
                  <p className={styles.entryMeta}>
                    {s.startTime.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} ·{" "}
                    {formatters.hours(s.hours)} @ {formatters.money(s.hourlyRate)}/hr
                  </p>
                  {s.status === "paid" && s.hoursWorked != null && s.hoursPaid != null && s.hoursPaid < s.hoursWorked && (
                    <p className={styles.adjusted}>
                      Employer paid {formatters.hours(s.hoursPaid)} of {formatters.hours(s.hoursWorked)} clocked
                      {s.payReviewStatus === "open" ? (
                        " · Review pending"
                      ) : s.payReviewStatus === "kept" ? (
                        " · Reviewed"
                      ) : (
                        <>
                          {" · "}
                          <button type="button" className={styles.linkButton} onClick={() => setReviewing(s)}>
                            Report pay issue
                          </button>
                        </>
                      )}
                    </p>
                  )}
                </div>
                <div className={styles.entryRight}>
                  <p className={styles.entryAmount}>{formatters.money(s.workerPayout, 2)}</p>
                  {s.status === "completed" ? (
                    <Badge variant="warning">Pending approval</Badge>
                  ) : s.transferred && s.cashedOut ? (
                    <Badge variant="success">⚡ Instant</Badge>
                  ) : s.transferred ? (
                    <Badge variant="success">Paid</Badge>
                  ) : (
                    <Badge variant="primary">Awaiting payout setup</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <PayReviewDialog shift={reviewing} onClose={() => setReviewing(null)} />
    </>
  );
}