import { ShiftView } from "./ShiftView";

/**
 * A shift that needs N workers is stored as N rows sharing a groupId — one row ("spot") per worker,
 * so each worker checks in, is approved, paid and reviewed on their own row.
 * These helpers compute spot counts per group and collapse a group's open spots into one listing.
 */
export type SpotCounts = Map<string, { total: number; filled: number }>;

export function spotCounts(rows: { groupId: string; status: string }[]): SpotCounts {
  const counts: SpotCounts = new Map();
  for (const r of rows) {
    if (r.status === "cancelled") continue;
    const c = counts.get(r.groupId) ?? { total: 0, filled: 0 };
    c.total++;
    if (r.status !== "open") c.filled++;
    counts.set(r.groupId, c);
  }
  return counts;
}

/** Keeps one open row per group (claimed rows are all kept) and stamps every row with its group's spot counts. */
export function collapseOpenSpots<T extends ShiftView>(rows: T[], counts: SpotCounts): T[] {
  const seenOpen = new Set<string>();
  const out: T[] = [];
  for (const r of rows) {
    if (r.status === "open") {
      if (seenOpen.has(r.groupId)) continue;
      seenOpen.add(r.groupId);
    }
    const c = counts.get(r.groupId);
    out.push({ ...r, slotsTotal: c?.total ?? 1, slotsFilled: c?.filled ?? 0 });
  }
  return out;
}