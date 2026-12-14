import { db } from "../../helpers/db";
import { ratingStats } from "../../helpers/ratingStats";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { OutputType } from "./discover_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "business", "admin");

    const rows = await db
      .selectFrom("workerProfiles as wp")
      .innerJoin("users as u", "u.id", "wp.userId")
      .select((eb) => [
        "wp.userId",
        "u.displayName as name",
        "wp.skillsTags",
        "wp.hourlyRateMin",
        "wp.hourlyRateMax",
        "wp.availability",
        "wp.experienceYears",
        "wp.bio",
        eb
          .selectFrom("shifts")
          .select(eb.fn.countAll<number>().as("n"))
          .whereRef("shifts.workerId", "=", "wp.userId")
          .where("shifts.status", "=", "paid")
          .as("gigsCompleted"),
      ])
      .where("wp.isVerified", "=", true)
      .limit(200)
      .execute();

    const stats = await ratingStats(rows.map((r) => r.userId));
    return {
      workers: rows.map((r) => ({
        ...r,
        gigsCompleted: Number(r.gigsCompleted ?? 0),
        rating: stats.get(r.userId)?.average ?? 0,
        reviewCount: stats.get(r.userId)?.count ?? 0,
      })),
    } satisfies OutputType;
  });
}