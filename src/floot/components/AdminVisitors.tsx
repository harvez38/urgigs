import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useVisitors } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "./Chart";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "./Skeleton";
import styles from "./AdminVisitors.module.css";

const RANGES = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const SOURCE_ICON: Record<string, string> = {
  direct: "🔗",
  facebook: "📘",
  instagram: "📸",
  google: "🔎",
  youtube: "▶️",
  tiktok: "🎵",
  craigslist: "📋",
  email: "✉️",
};

const PAGE_NAMES: Record<string, string> = {
  "/": "Home page",
  "/login": "Sign in / Sign up",
  "/guide": "Guide",
  "/terms": "Terms",
  "/privacy": "Privacy",
  "/worker": "Worker · Find Gigs",
  "/worker/earnings": "Worker · Earnings",
  "/worker/profile": "Worker · Profile",
  "/employer": "Employer · Shifts",
  "/employer/post": "Employer · Post",
  "/employer/discover": "Employer · Discover",
  "/employer/profile": "Employer · Profile",
};

const visitorLabel = (id: string) => `Visitor ${id.replace(/-/g, "").slice(0, 4).toUpperCase()}`;
const dayLabel = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function Bars({ rows, total }: { rows: { label: string; value: number }[]; total: number }) {
  return (
    <ul className={styles.bars}>
      {rows.map((r) => (
        <li key={r.label} className={styles.barRow}>
          <span className={styles.barFill} style={{ width: `${total ? Math.max(3, (r.value / total) * 100) : 0}%` }} />
          <span className={styles.barLabel}>{r.label}</span>
          <span className={styles.barValue}>{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

/** Admin "Visitors" tab: who's visiting urgigs.com, where they came from and what they looked at. */
export function AdminVisitors() {
  const [days, setDays] = useState(7);
  const { data, isFetching, error } = useVisitors(days);

  return (
    <div className={styles.wrap}>
      <div className={styles.ranges}>
        {RANGES.map((r) => (
          <button
            key={r.days}
            type="button"
            className={`${styles.range} ${days === r.days ? styles.rangeActive : ""}`}
            onClick={() => setDays(r.days)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {!data && isFetching ? (
        <Skeleton className={styles.skeleton} />
      ) : error || !data ? (
        <EmptyState icon="⚠️" title="Couldn't load visitors" description={error?.message ?? ""} />
      ) : data.totals.pageViews === 0 ? (
        <EmptyState
          icon="👀"
          title="No visitors yet"
          description="Visits show up here as soon as people open urgigs.com. Your own visits as admin aren't counted."
        />
      ) : (
        <>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Visitors</p>
              <p className={`${styles.statValue} ${styles.accent}`}>{data.totals.visitors}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Page views</p>
              <p className={styles.statValue}>{data.totals.pageViews}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Signed-in users</p>
              <p className={styles.statValue}>{data.totals.signedIn}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>New sign-ups</p>
              <p className={styles.statValue}>{data.totals.signups}</p>
            </div>
          </div>

          {data.daily.length > 1 && (
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Visitors per day</h3>
              <ChartContainer config={{ visitors: { label: "Visitors", color: "var(--chart-color-1)" } }} className={styles.chart}>
                <BarChart data={data.daily} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="date" tickFormatter={dayLabel} tickLine={false} axisLine={false} fontSize={11} minTickGap={16} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                  <ChartTooltip content={<ChartTooltipContent labelFormatter={(l) => dayLabel(String(l))} />} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="visitors" fill="var(--color-visitors)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </section>
          )}

          <div className={styles.grid}>
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Where they came from</h3>
              <Bars
                total={data.totals.visitors}
                rows={data.sources.map((s) => ({ label: `${SOURCE_ICON[s.source] ?? "🌐"} ${s.source}`, value: s.visitors }))}
              />
              <p className={styles.hint}>
                Tip: add <code>?utm_source=flyer</code> (or any name) to links you share to track them separately.
              </p>
            </section>
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Top pages</h3>
              <Bars
                total={data.pages[0]?.views ?? 0}
                rows={data.pages.map((p) => ({ label: PAGE_NAMES[p.path] ?? p.path, value: p.views }))}
              />
            </section>
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Devices</h3>
              <Bars
                total={data.totals.visitors}
                rows={data.devices.map((d) => ({
                  label: `${d.device === "phone" ? "📱" : d.device === "tablet" ? "📲" : "💻"} ${d.device}`,
                  value: d.visitors,
                }))}
              />
            </section>
          </div>

          <section className={styles.card}>
            <h3 className={styles.cardTitle}>Recent visits</h3>
            <ul className={styles.recent}>
              {data.recent.map((r, i) => (
                <li key={`${r.visitorId}-${i}`} className={styles.recentRow}>
                  <span className={styles.recentWho}>
                    <span className={styles.strong}>{r.name ?? visitorLabel(r.visitorId)}</span>
                    <span className={styles.muted}>
                      {r.name ? (r.accountType === "business" ? "Employer" : "Worker") : "Not signed in"} ·{" "}
                      {r.device === "phone" ? "📱" : r.device === "tablet" ? "📲" : "💻"} · {SOURCE_ICON[r.source ?? "direct"] ?? "🌐"}{" "}
                      {r.source ?? "direct"}
                    </span>
                  </span>
                  <span className={styles.recentWhat}>
                    <span>{PAGE_NAMES[r.path] ?? r.path}</span>
                    <span className={styles.muted}>
                      {formatters.day(r.at)} {formatters.time(r.at)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}