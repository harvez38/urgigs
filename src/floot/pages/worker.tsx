import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Search } from "lucide-react";
import { useAppMutation, useMyProfile, useMyShifts, useOpenShifts } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { getCurrentLocation } from "../helpers/getCurrentLocation";
import { shiftPay } from "../helpers/shiftPay";
import { canWorkCategory, requiredLicenseLabel } from "../helpers/licenses";
import { ShiftView } from "../helpers/ShiftView";
import { postClaimShift } from "../endpoints/shifts/claim_POST.schema";
import { postCheckIn, CHECK_IN_WINDOW_HOURS } from "../endpoints/shifts/check_in_POST.schema";
import { postCheckOut } from "../endpoints/shifts/check_out_POST.schema";
import { Button } from "../components/Button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/Dialog";
import { DisputeDialog } from "../components/DisputeDialog";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/Input";
import { PageHeader } from "../components/PageHeader";
import { PendingReviews } from "../components/PendingReviews";
import { ShiftCard } from "../components/ShiftCard";
import { ShiftListSkeleton } from "../components/ShiftListSkeleton";
import { ShiftStatusBadge } from "../components/ShiftStatusBadge";
import { Spinner } from "../components/Spinner";
import { Tabs, TabsList, TabsTrigger } from "../components/Tabs";
import styles from "./worker.module.css";

type Tab = "find" | "schedule";

const checkInOpensAt = (s: ShiftView) => new Date(s.startTime.getTime() - CHECK_IN_WINDOW_HOURS * 3_600_000);

export default function WorkerFindGigsPage() {
  const [tab, setTab] = useState<Tab>("find");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<ShiftView | null>(null);
  const [disputing, setDisputing] = useState<ShiftView | null>(null);
  const [locatingId, setLocatingId] = useState<number | null>(null);

  const open = useOpenShifts();
  const mine = useMyShifts();
  const profile = useMyProfile();
  const claim = useAppMutation(postClaimShift, "Shift claimed! It's on your schedule.");
  const checkIn = useAppMutation(postCheckIn, "Checked in. Have a great shift!");
  const checkOut = useAppMutation(
    postCheckOut,
    (o) => `Checked out after ${formatters.hours(o.hoursWorked)}. The employer will review and approve your pay.`
  );

  const openShifts = open.data?.shifts ?? [];
  const myShifts = mine.data?.shifts ?? [];
  const categories = useMemo(() => ["all", ...new Set(openShifts.map((s) => s.category))], [openShifts]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return openShifts.filter(
      (s) =>
        (category === "all" || s.category === category) &&
        (!q || [s.title, s.description, s.city, s.companyName].some((f) => f.toLowerCase().includes(q)))
    );
  }, [openShifts, query, category]);

  const handleCheckIn = async (shift: ShiftView) => {
    setLocatingId(shift.id);
    const coords = await getCurrentLocation();
    setLocatingId(null);
    checkIn.mutate({ shiftId: shift.id, lat: coords?.lat ?? null, lng: coords?.lng ?? null });
  };

  const now = new Date();
  const worker = profile.data?.worker;

  return (
    <>
      <Helmet>
        <title>{tab === "find" ? "Find Gigs" : "My Schedule"} · UrGigs</title>
      </Helmet>
      <PageHeader
        title={tab === "find" ? "Find Gigs" : "My Schedule"}
        subtitle={
          profile.data
            ? `${profile.data.gigsCompleted} gigs completed · ⭐ ${profile.data.rating.count ? profile.data.rating.average.toFixed(1) : "New"}`
            : " "
        }
      />

      {worker && !worker.isVerified && (
        <p className={styles.notice}>
          ⏳ Get verified to stand out to employers. Submit a background check from your Profile.
        </p>
      )}

      <PendingReviews className={styles.section} />

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className={styles.section}>
        <TabsList className={styles.tabs}>
          <TabsTrigger value="find">Find Gigs</TabsTrigger>
          <TabsTrigger value="schedule">My Schedule ({myShifts.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "find" ? (
        <>
          <div className={styles.search}>
            <Search size={16} className={styles.searchIcon} />
            <Input
              className={styles.searchInput}
              placeholder="Search gigs by title, company, location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className={styles.chips}>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`${styles.chip} ${category === c ? styles.chipActive : ""}`}
                onClick={() => setCategory(c)}
              >
                {c === "all" ? "All Gigs" : c}
              </button>
            ))}
          </div>
          <h2 className={styles.listTitle}>
            Available Shifts <span className={styles.muted}>({filtered.length})</span>
          </h2>

          {open.isFetching && !open.data ? (
            <ShiftListSkeleton />
          ) : open.error ? (
            <EmptyState
              icon="⚠️"
              title="Couldn't load gigs"
              description={open.error.message}
              action={<Button variant="outline" onClick={() => open.refetch()}>Try again</Button>}
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No gigs found"
              description="Try adjusting your search or filters. New shifts show up here as soon as they're posted."
            />
          ) : (
            <div className={styles.list}>
              {filtered.map((shift) => (
                <ShiftCard key={shift.id} shift={shift} variant="worker" onClick={() => setSelected(shift)} />
              ))}
            </div>
          )}
        </>
      ) : mine.isFetching && !mine.data ? (
        <ShiftListSkeleton />
      ) : myShifts.length === 0 ? (
        <EmptyState
          icon="📅"
          title="No upcoming shifts"
          description="Claim open gigs to build your schedule."
          action={<Button onClick={() => setTab("find")}>Find Gigs</Button>}
        />
      ) : (
        <div className={styles.list}>
          {myShifts.map((shift) => {
            const canCheckIn = shift.status === "assigned" && now >= checkInOpensAt(shift) && now <= shift.endTime;
            return (
              <ShiftCard
                key={shift.id}
                shift={shift}
                variant="worker"
                onClick={() => setSelected(shift)}
                actions={
                  <>
                    {shift.status === "assigned" &&
                      (canCheckIn ? (
                        <Button
                          size="sm"
                          disabled={locatingId === shift.id || checkIn.isPending}
                          onClick={() => handleCheckIn(shift)}
                        >
                          {locatingId === shift.id ? (
                            <>
                              <Spinner size="sm" /> Locating…
                            </>
                          ) : (
                            "📍 GPS Check-In"
                          )}
                        </Button>
                      ) : (
                        <p className={styles.hint}>
                          Check-in opens {formatters.day(checkInOpensAt(shift))}, {formatters.time(checkInOpensAt(shift))}
                        </p>
                      ))}
                    {shift.status === "in_progress" && (
                      <Button
                        size="sm"
                        disabled={checkOut.isPending}
                        onClick={() => checkOut.mutate({ shiftId: shift.id })}
                      >
                        📍 GPS Check-Out
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className={styles.dispute} onClick={() => setDisputing(shift)}>
                      🚩 Flag Dispute
                    </Button>
                  </>
                }
              />
            );
          })}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className={styles.detail}>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>
                  {selected.companyName} · {selected.category}
                </DialogDescription>
              </DialogHeader>
              <ShiftStatusBadge status={selected.status} className={styles.detailBadge} />

              <div className={styles.detailGrid}>
                <div>
                  <p className={styles.k}>Hourly Rate</p>
                  <p className={styles.vAccent}>{formatters.money(selected.hourlyRate)}/hr</p>
                </div>
                <div>
                  <p className={styles.k}>Est. Total Pay</p>
                  <p className={styles.vSuccess}>{formatters.money(shiftPay(selected).gross)}</p>
                </div>
                <div>
                  <p className={styles.k}>Duration</p>
                  <p className={styles.v}>{formatters.hours(shiftPay(selected).hours)}</p>
                </div>
                <div>
                  <p className={styles.k}>Location</p>
                  <p className={styles.v}>{[selected.city, selected.state].filter(Boolean).join(", ") || "On site"}</p>
                </div>
                {selected.slotsTotal > 1 && (
                  <div>
                    <p className={styles.k}>Workers Needed</p>
                    <p className={styles.v}>
                      {selected.slotsTotal} · {selected.slotsTotal - selected.slotsFilled} spot
                      {selected.slotsTotal - selected.slotsFilled !== 1 ? "s" : ""} left
                    </p>
                  </div>
                )}
              </div>

              <div className={styles.block}>
                <p className={styles.k}>Date & Time</p>
                <p className={styles.v}>{formatters.longDay(selected.startTime)}</p>
                <p className={styles.muted}>
                  {formatters.time(selected.startTime)} – {formatters.time(selected.endTime)}
                </p>
              </div>
              <div className={styles.block}>
                <p className={styles.k}>Description</p>
                <p className={styles.body}>{selected.description}</p>
              </div>
              {selected.location && (
                <div className={styles.block}>
                  <p className={styles.k}>Address</p>
                  <p className={styles.body}>
                    {[selected.location, selected.city, selected.state].filter(Boolean).join(", ")}
                  </p>
                </div>
              )}
              {selected.requirements.length > 0 && (
                <div className={styles.block}>
                  <p className={styles.k}>Requirements & Instructions</p>
                  <div className={styles.reqs}>
                    {selected.requirements.map((r) => (
                      <span key={r} className={styles.req}>{r}</span>
                    ))}
                  </div>
                </div>
              )}

              {selected.status === "open" && !canWorkCategory(profile.data?.licenses ?? [], selected.category, selected.endTime) ? (
                <div className={styles.licenseNeeded}>
                  <p className={styles.body}>
                    🪪 This shift requires a verified <b>{requiredLicenseLabel(selected.category)}</b> license that's valid
                    through the shift. Add yours in your Profile and we'll verify it with the state.
                  </p>
                  <Button asChild variant="outline">
                    <Link to="/worker/profile">Add my license</Link>
                  </Button>
                </div>
              ) : selected.status === "open" ? (
                <Button
                  size="lg"
                  disabled={claim.isPending}
                  onClick={() =>
                    claim.mutate({ shiftId: selected.id }, { onSuccess: () => { setSelected(null); setTab("schedule"); } })
                  }
                >
                  {claim.isPending ? "Claiming…" : selected.slotsTotal > 1 ? "🎯 Claim a Spot" : "🎯 Claim This Shift"}
                </Button>
              ) : (
                <p className={styles.onSchedule}>📅 On Your Schedule</p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
      <DisputeDialog shift={disputing} onClose={() => setDisputing(null)} />
    </>
  );
}