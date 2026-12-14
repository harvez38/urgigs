import { db } from "./db";

/** Average star rating (1 decimal) and count of reviews received, per user id. */
export async function ratingStats(userIds: number[]) {
  const stats = new Map<number, { average: number; count: number }>();
  if (userIds.length === 0) return stats;
  const rows = await db
    .selectFrom("reviews")
    .select(({ fn }) => [
      "revieweeId",
      fn.avg<number>("ratingStars").as("average"),
      fn.countAll<number>().as("count"),
    ])
    .where("revieweeId", "in", userIds)
    .groupBy("revieweeId")
    .execute();
  for (const r of rows) {
    stats.set(r.revieweeId, {
      average: Math.round(Number(r.average) * 10) / 10,
      count: Number(r.count),
    });
  }
  return stats;
}