import { useState } from "react";
import { Helmet } from "react-helmet";
import { Plus } from "lucide-react";
import { useAppMutation, useEmployerShifts, useMyProfile } from "../helpers/useAppData";
import { shiftPay } from "../helpers/shiftPay";
import { formatters } from "../helpers/formatters";
import { ShiftView } from "../helpers/ShiftView";
import { Button } from "../components/Button";
import { ApproveShiftDialog } from "../components/ApproveShiftDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/Dialog";
import { DisputeDialog } from "../components/DisputeDialog";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { PendingReviews } from "../components/PendingReviews";
import { PostShiftForm } from "../components/PostShiftForm";
import { ShiftCard } from "../components/ShiftCard";
import { ShiftListSkeleton } from "../components/ShiftListSkeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/Tabs";
import styles from "./employer.module.css";

type View = "active" | "approve" | "past";

const VIEWS: Record<View, ShiftView["status"][]> = {
  active: ["open", "assigned", "in_progress"],
  approve: ["completed"],
  past: ["paid", "cancelled", "disputed"],
};

const EMPTY: Record<View, { icon: string; title: string; description: string }> = {
  active: { icon: "📋", title: "No active postings", description: "Post your first shift to start finding reliable workers." },
  approve: { icon: "✅", title: "Nothing to approve", description: "Shifts appear here once the worker checks out." },
  past: { icon: "📦", title: "No past gigs", description: "Paid, cancelled and disputed shifts will appear here." },
};

export default function EmployerHubPage() {
  const [view, setView] = useState<View>("active");
  const [posting, setPosting] = useState(false);
  const [disputing, setDisputing] = useState<ShiftView | null>(null);
  const [approving, setApproving] = useState<ShiftView | null>(null);
  const shifts = useEmployerShifts();
  const profile = useMyProfile();

  const all = shifts.data?.shifts ?? [];
  const byView = (v: View) => all.filter((s) => VIEWS[v].includes(s.status));
  const displayed = byView(view);
  const business = profile.data?.business;

  return (
    <>
      <Helmet>
        <title>Employer Hub · UrGigs</title>
      </Helmet>
      <PageHeader
        title="Employer Hub"
        subtitle={business ? `${business.companyName}${business.city ? ` · ${business.city}, ${business.state}` : ""}` : " "}
        action={
          <Button size="sm" onClick={() => setPosting(true)}>
            <Plus size={16} /> Post a New Shift
          </Button>
        }
      />

      <PendingReviews className={styles.section} />

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{all.length}</span>
          <span className={styles.statLabel}>Total</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{byView("active").length}</span>
          <span className={styles.statLabel}>Active</span>
        </div>
        <div className={styles.stat}>
          <span className={`${styles.statValue} ${byView("approve").length ? styles.highlight : ""}`}>
            {byView("approve").length}
          </span>
          <span className={styles.statLabel}>To approve</span>
        </div>
      </div>

      <Tabs value={view} onValueChange={(v) => setView(v as View)} className={styles.section}>
        <TabsList className={styles.tabs}>
          <TabsTrigger value="active">Active ({byView("active").length})</TabsTrigger>
          <TabsTrigger value="approve">Approve ({byView("approve").length})</TabsTrigger>
          <TabsTrigger value="past">Past ({byView("past").length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {shifts.isFetching && !shifts.data ? (
        <ShiftListSkeleton />
      ) : shifts.error ? (
        <EmptyState
          icon="⚠️"
          title="Couldn't load your shifts"
          description={shifts.error.message}
          action={<Button variant="outline" onClick={() => shifts.refetch()}>Try again</Button>}
        />
      ) : displayed.length === 0 ? (
        <EmptyState
          {...EMPTY[view]}
          action={view === "active" ? <Button onClick={() => setPosting(true)}>Post a New Shift</Button> : undefined}
        />
      ) : (
        <div className={styles.list}>
          {displayed.map((shift) => (
            <ShiftCard
              key={shift.id}
              shift={shift}
              variant="employer"
              actions={
                <>
                  {shift.status === "completed" && (
                    <Button size="sm" onClick={() => setApproving(shift)}>
                      ✓ Review & Pay {formatters.money(shiftPay(shift).employerTotal, 2)}
                    </Button>
                  )}
                  {["assigned", "in_progress", "completed"].includes(shift.status) && (
                    <Button size="sm" variant="outline" className={styles.dispute} onClick={() => setDisputing(shift)}>
                      🚩 Flag Dispute
                    </Button>
                  )}
                </>
              }
            />
          ))}
        </div>
      )}

      <Dialog open={posting} onOpenChange={setPosting}>
        <DialogContent className={styles.postDialog}>
          <DialogHeader>
            <DialogTitle>Post a New Shift</DialogTitle>
          </DialogHeader>
          <PostShiftForm
            onCancel={() => setPosting(false)}
            onPosted={() => {
              setPosting(false);
              setView("active");
            }}
          />
        </DialogContent>
      </Dialog>
      <DisputeDialog shift={disputing} onClose={() => setDisputing(null)} />
      <ApproveShiftDialog shift={approving} onClose={() => setApproving(null)} />
    </>
  );
}