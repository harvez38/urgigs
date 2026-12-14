import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Search } from "lucide-react";
import { useAdminOverview, useAppMutation, useCategories } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { postVerifyWorker } from "../endpoints/admin/verify_worker_POST.schema";
import { postBackgroundDecision } from "../endpoints/admin/background_decision_POST.schema";
import { postResolveDispute } from "../endpoints/admin/resolve_dispute_POST.schema";
import { postResolvePayReview } from "../endpoints/admin/resolve_pay_review_POST.schema";
import { postSetFreeShifts } from "../endpoints/admin/free_shifts_POST.schema";
import { postLicenseDecision } from "../endpoints/admin/license_decision_POST.schema";
import { postToggleCategory } from "../endpoints/admin/category_toggle_POST.schema";
import { ShiftCategory } from "../endpoints/shifts/create_POST.schema";
import { Switch } from "../components/Switch";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { AdminVisitors } from "../components/AdminVisitors";
import { ShiftStatusBadge } from "../components/ShiftStatusBadge";
import { postDeleteUser } from "../endpoints/admin/delete_user_POST.schema";
import { postDeleteShift } from "../endpoints/admin/delete_shift_POST.schema";
import { AdminUserRow } from "../endpoints/admin/overview_GET.schema";
import { ShiftView } from "../helpers/ShiftView";
import { formatExpiry, LICENSE_INFO } from "../helpers/licenses";
import { payFor } from "../helpers/shiftPay";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/Input";
import { PageHeader } from "../components/PageHeader";
import { LogoutButton } from "../components/LogoutButton";
import { Skeleton } from "../components/Skeleton";
import { StarRating } from "../components/StarRating";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import styles from "./admin.module.css";

export default function AdminDashboardPage() {
  const { data, isFetching, error, refetch } = useAdminOverview();
  const [query, setQuery] = useState("");
  const [shiftQuery, setShiftQuery] = useState("");
  const [deletingUser, setDeletingUser] = useState<AdminUserRow | null>(null);
  const [deletingShift, setDeletingShift] = useState<ShiftView | null>(null);
  const deleteUser = useAppMutation(postDeleteUser, (o) =>
    o.reopenedShifts
      ? `User deleted. ${o.reopenedShifts} claimed spot${o.reopenedShifts === 1 ? " is" : "s are"} open again.`
      : o.deletedShifts
        ? `User deleted with ${o.deletedShifts} shift${o.deletedShifts === 1 ? "" : "s"}.`
        : "User deleted"
  );
  const deleteShift = useAppMutation(postDeleteShift, "Shift deleted");
  const verify = useAppMutation(postVerifyWorker, "Worker verified");
  const decide = useAppMutation(postBackgroundDecision, "Background check updated");
  const resolve = useAppMutation(postResolveDispute, "Dispute resolved");
  const resolvePay = useAppMutation(postResolvePayReview, "Pay review resolved");
  const decideLicense = useAppMutation(postLicenseDecision, "License updated");
  const categories = useCategories();
  const toggleCategory = useAppMutation(postToggleCategory, (o) => `${o.category} is now ${o.enabled ? "ON" : "OFF"}`);
  const setFree = useAppMutation(postSetFreeShifts, (o) =>
    o.freeShifts ? `🎁 ${o.freeShifts} free shift${o.freeShifts === 1 ? "" : "s"} set` : "Free shifts removed"
  );

  const users = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.users ?? []).filter(
      (u) =>
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.accountType ?? "").includes(q)
    );
  }, [data, query]);

  const shifts = useMemo(() => {
    const q = shiftQuery.trim().toLowerCase();
    return (data?.allShifts ?? []).filter(
      (s) =>
        !q ||
        [s.title, s.companyName, s.workerName ?? "", s.status, s.category].some((f) => f.toLowerCase().includes(q))
    );
  }, [data, shiftQuery]);

  if (isFetching && !data) {
    return (
      <div className={styles.statsGrid}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className={styles.statSkeleton} />
        ))}
      </div>
    );
  }
  if (error || !data) {
    return (
      <EmptyState
        icon="⚠️"
        title="Couldn't load the dashboard"
        description={error?.message ?? ""}
        action={<Button variant="outline" onClick={() => refetch()}>Try again</Button>}
      />
    );
  }

  const { stats, transactions, disputes, pendingChecks, payReviews, pendingLicenses } = data;

  return (
    <>
      <Helmet>
        <title>Admin · UrGigs</title>
      </Helmet>
      <PageHeader title="UrGigs Admin" subtitle="Users, payments, disputes and verification" action={<LogoutButton />} />

      <p className={`${styles.modeBanner} ${data.stripeMode === "live" ? styles.modeLive : ""}`}>
        <span className={styles.modeDot} />
        {data.stripeMode === "live"
          ? "Stripe live mode: real cards are charged and workers are paid. SMS alerts are still simulated."
          : data.stripeMode === "test"
            ? "Stripe test mode: no real money moves. SMS alerts are simulated."
            : "Demo mode: payments and SMS are simulated. Connect Stripe test keys to use real payments."}
      </p>

      <div className={styles.statsGrid}>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Platform Volume</p>
          <p className={styles.statValue}>{formatters.money(stats.totalVolume)}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Service Fees (paid by employers)</p>
          <p className={`${styles.statValue} ${styles.accent}`}>{formatters.money(stats.totalFees)}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Total Shifts</p>
          <p className={styles.statValue}>{stats.totalShifts}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Active Disputes</p>
          <p className={`${styles.statValue} ${stats.disputedShifts ? styles.danger : ""}`}>{stats.disputedShifts}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Pending BG Checks</p>
          <p className={`${styles.statValue} ${stats.pendingChecks ? styles.warn : ""}`}>{stats.pendingChecks}</p>
        </div>
      </div>

      <Tabs defaultValue="users">
        <TabsList className={styles.tabs}>
          <TabsTrigger value="users">Users ({data.users.length})</TabsTrigger>
          <TabsTrigger value="visitors">Visitors</TabsTrigger>
          <TabsTrigger value="transactions">Transactions ({transactions.length})</TabsTrigger>
          <TabsTrigger value="shifts">Shifts ({data.allShifts.length})</TabsTrigger>
          <TabsTrigger value="disputes">Disputes ({disputes.length + payReviews.length})</TabsTrigger>
          <TabsTrigger value="checks">BG Checks ({pendingChecks.length})</TabsTrigger>
          <TabsTrigger value="licenses">Licenses ({pendingLicenses.length})</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className={styles.panel}>
          <div className={styles.search}>
            <Search size={16} className={styles.searchIcon} />
            <Input
              className={styles.searchInput}
              placeholder="Search users by name, email, or role..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className={styles.table}>
            <div className={`${styles.tr} ${styles.th}`}>
              <span>User</span>
              <span>Role</span>
              <span>Status</span>
              <span className={styles.right}>Actions</span>
            </div>
            {users.map((u) => (
              <div key={u.id} className={styles.tr}>
                <span className={styles.userCell}>
                  <span className={styles.strong}>{u.displayName}</span>
                  <span className={styles.muted}>{u.email}</span>
                </span>
                <span data-label="Role">
                  <Badge variant="secondary">{u.accountType === "business" ? "Employer" : u.accountType === "worker" ? "Worker" : "—"}</Badge>
                </span>
                <span data-label="Status">
                  {u.accountType === "worker" ? (
                    u.isVerified ? <Badge variant="success">✓ Verified</Badge> : <Badge variant="warning">⏳ Unverified</Badge>
                  ) : u.accountType === "business" && (u.freeShifts ?? 0) > 0 ? (
                    <Badge variant="warning">🎁 {u.freeShifts} free shift{u.freeShifts === 1 ? "" : "s"}</Badge>
                  ) : (
                    <Badge variant="success">✓ Active</Badge>
                  )}
                </span>
                <span className={`${styles.right} ${styles.actionCell}`}>
                  {u.accountType === "worker" && !u.isVerified ? (
                    <Button size="sm" variant="outline" disabled={verify.isPending} onClick={() => verify.mutate({ userId: u.id })}>
                      Verify
                    </Button>
                  ) : u.accountType === "business" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={setFree.isPending}
                        onClick={() => setFree.mutate({ userId: u.id, freeShifts: (u.freeShifts ?? 0) + 1 })}
                      >
                        🎁 +1 free shift
                      </Button>
                      {(u.freeShifts ?? 0) > 0 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={setFree.isPending}
                          onClick={() => setFree.mutate({ userId: u.id, freeShifts: 0 })}
                        >
                          Remove
                        </Button>
                      )}
                    </>
                  ) : null}
                  <Button size="sm" variant="outline" className={styles.deleteButton} onClick={() => setDeletingUser(u)}>
                    🗑️ Delete
                  </Button>
                </span>
              </div>
            ))}
            {users.length === 0 && <p className={styles.emptyRow}>No users match your search.</p>}
          </div>
        </TabsContent>

        <TabsContent value="visitors" className={styles.panel}>
          <AdminVisitors />
        </TabsContent>

        <TabsContent value="shifts" className={styles.panel}>
          <div className={styles.search}>
            <Search size={16} className={styles.searchIcon} />
            <Input
              className={styles.searchInput}
              placeholder="Search shifts by title, business, worker or status..."
              value={shiftQuery}
              onChange={(e) => setShiftQuery(e.target.value)}
            />
          </div>
          <div className={styles.table}>
            {shifts.map((s) => (
              <div key={s.id} className={styles.toggleRow}>
                <span className={styles.userCell}>
                  <span className={styles.strong}>
                    {s.title}
                    {s.slotsTotal > 1 ? ` · spot of ${s.slotsTotal}` : ""}
                  </span>
                  <span className={styles.muted}>
                    {s.companyName} · {s.workerName ?? "No worker"} · {formatters.day(s.startTime)} {formatters.time(s.startTime)} ·{" "}
                    {formatters.money(s.hourlyRate)}/hr
                  </span>
                </span>
                <span className={styles.toggleSide}>
                  <ShiftStatusBadge status={s.status} />
                  <Button size="sm" variant="outline" className={styles.deleteButton} onClick={() => setDeletingShift(s)}>
                    🗑️
                  </Button>
                </span>
              </div>
            ))}
            {shifts.length === 0 && <p className={styles.emptyRow}>No shifts match your search.</p>}
          </div>
        </TabsContent>

        <TabsContent value="transactions" className={styles.panel}>
          <div className={styles.table}>
            <div className={`${styles.tr} ${styles.tx} ${styles.th}`}>
              <span>Shift</span>
              <span>Business</span>
              <span>Worker</span>
              <span className={styles.right}>Amount</span>
              <span className={styles.right}>Fee</span>
              <span className={styles.right}>Status</span>
            </div>
            {transactions.map((t) => (
              <div key={t.id} className={`${styles.tr} ${styles.tx}`}>
                <span className={styles.userCell}>
                  <span className={styles.strong}>{t.title}</span>
                  <span className={styles.muted}>{t.startTime.toLocaleDateString("en-US")}</span>
                </span>
                <span data-label="Business">{t.companyName}</span>
                <span data-label="Worker">{t.workerName ?? "Unassigned"}</span>
                <span data-label="Amount" className={`${styles.right} ${styles.num}`}>{formatters.money(t.gross, 2)}</span>
                <span data-label="Fee" className={`${styles.right} ${styles.num}`}>{formatters.money(t.fee, 2)}</span>
                <span data-label="Status" className={styles.right}>
                  {t.status === "paid" ? <Badge variant="success">Paid</Badge> : <Badge variant="warning">Pending</Badge>}
                </span>
              </div>
            ))}
            {transactions.length === 0 && <p className={styles.emptyRow}>No completed transactions yet.</p>}
          </div>
        </TabsContent>

        <TabsContent value="disputes" className={styles.panel}>
          {payReviews.length > 0 && (
            <div className={styles.cards}>
              {payReviews.map((r) => {
                const missing = (r.hoursWorked ?? 0) - (r.hoursPaid ?? 0);
                const diff = payFor(Math.max(0, missing), r.hourlyRate, { ...r, noMinimum: true });
                return (
                  <article key={`pay-${r.id}`} className={styles.card}>
                    <div className={styles.cardHead}>
                      <div>
                        <h3 className={styles.cardTitle}>{r.title}</h3>
                        <p className={styles.muted}>{r.companyName} · {formatters.day(r.startTime)}</p>
                      </div>
                      <Badge variant="warning">🧾 Pay review</Badge>
                    </div>
                    <div className={styles.facts}>
                      <span>Worker: <b>{r.workerName ?? "—"}</b></span>
                      <span>
                        GPS: <b>{r.checkInTime ? formatters.time(r.checkInTime) : "—"} – {r.checkOutTime ? formatters.time(r.checkOutTime) : "—"}</b>
                      </span>
                      <span>Clocked: <b>{formatters.hours(r.hoursWorked ?? 0)}</b></span>
                      <span>Paid: <b>{formatters.hours(r.hoursPaid ?? 0)}</b></span>
                    </div>
                    {r.payReviewReason && <p className={styles.reason}>“{r.payReviewReason}” <span className={styles.muted}>— {r.workerName}</span></p>}
                    <div className={styles.cardActions}>
                      <Button size="sm" disabled={resolvePay.isPending} onClick={() => resolvePay.mutate({ shiftId: r.id, resolution: "pay_difference" })}>
                        ✓ Pay {formatters.money(diff.workerPayout, 2)} more (charge employer {formatters.money(diff.employerTotal, 2)})
                      </Button>
                      <Button size="sm" variant="outline" disabled={resolvePay.isPending} onClick={() => resolvePay.mutate({ shiftId: r.id, resolution: "keep" })}>
                        Keep paid hours
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {disputes.length === 0 && payReviews.length === 0 ? (
            <EmptyState icon="✅" title="No Active Disputes" description="All disputes have been resolved." />
          ) : disputes.length === 0 ? null : (
            <div className={styles.cards}>
              {disputes.map((d) => (
                <article key={d.id} className={styles.card}>
                  <div className={styles.cardHead}>
                    <div>
                      <h3 className={styles.cardTitle}>{d.title}</h3>
                      <p className={styles.muted}>
                        {d.companyName} · {[d.city, d.state].filter(Boolean).join(", ")}
                      </p>
                    </div>
                    <Badge variant="destructive">Disputed</Badge>
                  </div>
                  <div className={styles.facts}>
                    <span>Worker: <b>{d.workerName ?? "Unassigned"}</b></span>
                    <span>Rate: <b>{formatters.money(d.hourlyRate)}/hr</b></span>
                    <span>Date: <b>{formatters.day(d.startTime)}</b></span>
                  </div>
                  {d.disputeReason && (
                    <p className={styles.reason}>
                      “{d.disputeReason}” <span className={styles.muted}>— {d.disputedByName ?? "Unknown"}</span>
                    </p>
                  )}
                  <div className={styles.cardActions}>
                    <Button size="sm" disabled={resolve.isPending || !d.workerId} onClick={() => resolve.mutate({ shiftId: d.id, resolution: "approve" })}>
                      ✓ Approve Worker Payout
                    </Button>
                    <Button size="sm" variant="destructive" disabled={resolve.isPending} onClick={() => resolve.mutate({ shiftId: d.id, resolution: "cancel" })}>
                      ✗ Cancel (don't charge employer)
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="checks" className={styles.panel}>
          {pendingChecks.length === 0 ? (
            <EmptyState icon="✅" title="No Pending Background Checks" description="All background checks have been reviewed." />
          ) : (
            <div className={styles.cards}>
              {pendingChecks.map((p) => (
                <article key={p.userId} className={styles.card}>
                  <div className={styles.cardHead}>
                    <div>
                      <h3 className={styles.cardTitle}>{p.name}</h3>
                      <p className={styles.muted}>{p.email}</p>
                    </div>
                    <Badge variant="warning">⏳ Pending</Badge>
                  </div>
                  <div className={styles.facts}>
                    <span>Experience: <b>{p.experienceYears} yrs</b></span>
                    <span>Skills: <b>{p.skillsTags.join(", ") || "—"}</b></span>
                    <span>Rating: {p.rating ? <StarRating rating={p.rating} showValue /> : <b>New</b>}</span>
                  </div>
                  <div className={styles.cardActions}>
                    <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ userId: p.userId, decision: "passed" })}>
                      ✓ Approve (Pass)
                    </Button>
                    <Button size="sm" variant="destructive" disabled={decide.isPending} onClick={() => decide.mutate({ userId: p.userId, decision: "failed" })}>
                      ✗ Reject (Fail)
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="licenses" className={styles.panel}>
          {pendingLicenses.length === 0 ? (
            <EmptyState icon="🪪" title="No licenses to verify" description="New worker licenses show up here." />
          ) : (
            <div className={styles.cards}>
              {pendingLicenses.map((l) => {
                const info = LICENSE_INFO[l.licenseType];
                return (
                  <article key={l.id} className={styles.card}>
                    <div className={styles.cardHead}>
                      <div>
                        <h3 className={styles.cardTitle}>{l.name}</h3>
                        <p className={styles.muted}>{l.email}</p>
                      </div>
                      <Badge variant="warning">🪪 {info?.short ?? l.licenseType}</Badge>
                    </div>
                    <div className={styles.facts}>
                      <span>Type: <b>{info?.label ?? l.licenseType}</b></span>
                      <span>Number: <b>{l.licenseNumber}</b></span>
                      <span>State: <b>{l.licenseState}</b></span>
                      <span>Expires: <b>{formatExpiry(l.expiresOn)}</b></span>
                    </div>
                    <p className={styles.muted}>
                      Check that the number is <b>active</b>, the <b>name matches {l.name}</b> and the expiration date matches in the{" "}
                      <a href={info?.lookupUrl} target="_blank" rel="noreferrer">
                        {info?.lookupName ?? "state lookup"} ↗
                      </a>
                      .
                    </p>
                    <div className={styles.cardActions}>
                      <Button size="sm" disabled={decideLicense.isPending} onClick={() => decideLicense.mutate({ licenseId: l.id, decision: "verified" })}>
                        ✓ Verified
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={decideLicense.isPending}
                        onClick={() =>
                          decideLicense.mutate({
                            licenseId: l.id,
                            decision: "rejected",
                            note: "The number, name or expiration date didn't match Florida's records, or the license isn't active",
                          })
                        }
                      >
                        ✗ Doesn't match
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="categories" className={styles.panel}>
          <p className={styles.muted}>
            Switch categories on or off for businesses. Turning one off hides it from the Post form right away; shifts
            already posted stay up. Turning on a licensed category (🪪) also shows workers the Professional Licenses
            section so they can get verified.
          </p>
          <div className={styles.table}>
            {(categories.data?.categories ?? []).map((c) => (
              <label key={c.name} className={styles.toggleRow}>
                <span className={styles.userCell}>
                  <span className={styles.strong}>
                    {c.licensed ? "🪪 " : ""}
                    {c.name}
                  </span>
                  <span className={styles.muted}>
                    {c.licensed ? "Licensed: only workers with a verified license can claim" : "No license needed"}
                  </span>
                </span>
                <span className={styles.toggleSide}>
                  <span className={c.enabled ? styles.on : styles.off}>{c.enabled ? "ON" : "OFF"}</span>
                  <Switch
                    checked={c.enabled}
                    disabled={toggleCategory.isPending}
                    onCheckedChange={(enabled) => toggleCategory.mutate({ category: c.name as ShiftCategory, enabled })}
                    aria-label={`${c.name} ${c.enabled ? "on" : "off"}`}
                  />
                </span>
              </label>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={!!deletingUser}
        title={`Delete ${deletingUser?.displayName ?? "user"}?`}
        description={
          deletingUser?.accountType === "business"
            ? "This permanently deletes the employer's account and every shift they posted. Workers who claimed one of their upcoming shifts are notified. Past payments stay in Stripe. This can't be undone."
            : "This permanently deletes the worker's account, profile, licenses and reviews. Their upcoming claimed shifts open back up for other workers. Past payments stay in Stripe. This can't be undone."
        }
        confirmLabel="Delete account"
        busy={deleteUser.isPending}
        onCancel={() => setDeletingUser(null)}
        onConfirm={() => deletingUser && deleteUser.mutate({ userId: deletingUser.id }, { onSettled: () => setDeletingUser(null) })}
      />
      <ConfirmDialog
        open={!!deletingShift}
        title={`Delete "${deletingShift?.title ?? "shift"}"?`}
        description={
          deletingShift?.status === "paid"
            ? "This removes a paid shift from UrGigs' records and admin totals. The payment itself stays in Stripe. This can't be undone."
            : deletingShift?.workerId
              ? `${deletingShift.workerName ?? "The worker"} has claimed this shift and will be told it's cancelled. The employer is notified too. This can't be undone.`
              : "This removes the shift so workers can't claim it. The employer is notified. This can't be undone."
        }
        confirmLabel="Delete shift"
        busy={deleteShift.isPending}
        onCancel={() => setDeletingShift(null)}
        onConfirm={() => deletingShift && deleteShift.mutate({ shiftId: deletingShift.id }, { onSettled: () => setDeletingShift(null) })}
      />
    </>
  );
}