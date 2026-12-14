import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Search } from "lucide-react";
import { useDiscoverWorkers } from "../helpers/useAppData";
import { DiscoverableWorker } from "../endpoints/workers/discover_GET.schema";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/Input";
import { PageHeader } from "../components/PageHeader";
import { ShiftListSkeleton } from "../components/ShiftListSkeleton";
import { StarRating } from "../components/StarRating";
import { ToggleGroup, ToggleGroupItem } from "../components/ToggleGroup";
import styles from "./employer.discover.module.css";

type SortBy = "rating" | "experience" | "gigs";

const SORTS: Record<SortBy, (a: DiscoverableWorker, b: DiscoverableWorker) => number> = {
  rating: (a, b) => b.rating - a.rating,
  experience: (a, b) => b.experienceYears - a.experienceYears,
  gigs: (a, b) => b.gigsCompleted - a.gigsCompleted,
};

export default function WorkerDiscoveryPage() {
  const { data, isFetching, error, refetch } = useDiscoverWorkers();
  const [query, setQuery] = useState("");
  const [skill, setSkill] = useState("all");
  const [sortBy, setSortBy] = useState<SortBy>("rating");
  const workers = data?.workers ?? [];

  const skills = useMemo(
    () => ["all", ...Array.from(new Set(workers.flatMap((w) => w.skillsTags))).sort()],
    [workers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workers
      .filter((w) => skill === "all" || w.skillsTags.includes(skill))
      .filter(
        (w) =>
          !q ||
          w.name.toLowerCase().includes(q) ||
          w.bio.toLowerCase().includes(q) ||
          w.skillsTags.some((s) => s.includes(q))
      )
      .sort(SORTS[sortBy]);
  }, [workers, skill, query, sortBy]);

  return (
    <>
      <Helmet>
        <title>Discover Workers · UrGigs</title>
      </Helmet>
      <PageHeader title="Discover Workers" subtitle="Browse verified workers by skills and ratings" />

      <div className={styles.search}>
        <Search size={16} className={styles.searchIcon} />
        <Input
          className={styles.searchInput}
          placeholder="Search by name, skill, or bio..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className={styles.chips}>
        {skills.map((s) => (
          <button
            key={s}
            type="button"
            className={`${styles.chip} ${skill === s ? styles.chipActive : ""}`}
            onClick={() => setSkill(s)}
          >
            {s === "all" ? "All Skills" : s}
          </button>
        ))}
      </div>

      <div className={styles.sortRow}>
        <span className={styles.count}>
          {filtered.length} worker{filtered.length !== 1 ? "s" : ""} found
        </span>
        <ToggleGroup type="single" size="sm" value={sortBy} onValueChange={(v) => v && setSortBy(v as SortBy)}>
          <ToggleGroupItem value="rating">⭐ Rating</ToggleGroupItem>
          <ToggleGroupItem value="experience">📅 Exp</ToggleGroupItem>
          <ToggleGroupItem value="gigs">🎯 Gigs</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {isFetching && !data ? (
        <ShiftListSkeleton />
      ) : error ? (
        <EmptyState
          icon="⚠️"
          title="Couldn't load workers"
          description={error.message}
          action={<Button variant="outline" onClick={() => refetch()}>Try again</Button>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🔍" title="No workers found" description="Try adjusting your filters or search query." />
      ) : (
        <div className={styles.list} data-testid="worker-list">
          {filtered.map((w) => (
            <article key={w.userId} className={styles.card}>
              <div className={styles.cardHead}>
                <span className={styles.avatar}>{w.name.charAt(0).toUpperCase()}</span>
                <div className={styles.nameBlock}>
                  <div className={styles.nameRow}>
                    <h3 className={styles.name}>{w.name}</h3>
                    <Badge variant="success">✓ Verified</Badge>
                  </div>
                  <StarRating rating={w.rating} showValue />
                </div>
              </div>
              <div className={styles.statsRow}>
                <div>
                  <p className={styles.statValue}>{w.experienceYears}yr</p>
                  <p className={styles.statLabel}>Experience</p>
                </div>
                <div>
                  <p className={styles.statValue}>{w.gigsCompleted}</p>
                  <p className={styles.statLabel}>Gigs Done</p>
                </div>
                <div>
                  <p className={styles.statValue}>
                    ${w.hourlyRateMin}-${w.hourlyRateMax}
                  </p>
                  <p className={styles.statLabel}>$/hr</p>
                </div>
              </div>
              {w.bio && <p className={styles.bio}>{w.bio}</p>}
              {w.skillsTags.length > 0 && (
                <div className={styles.skills}>
                  {w.skillsTags.slice(0, 4).map((s) => (
                    <span key={s} className={styles.skill}>{s}</span>
                  ))}
                  {w.skillsTags.length > 4 && <span className={styles.more}>+{w.skillsTags.length - 4} more</span>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}