import { db } from "../../helpers/db";
import { ratingStats } from "../../helpers/ratingStats";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { WorkerLicenseView } from "../../helpers/licenses";
import { OutputType } from "./me_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const session = await requireAccount(request);
    const isWorker = session.accountType === "worker";

    const [user, business, worker, stats, recentReviews, gigs, licenses] = await Promise.all([
      db
        .selectFrom("users")
        .select(["id", "email", "displayName", "phone", "createdAt"])
        .where("id", "=", session.id)
        .executeTakeFirstOrThrow(),
      db.selectFrom("businessProfiles").selectAll().where("userId", "=", session.id).executeTakeFirst(),
      db.selectFrom("workerProfiles").selectAll().where("userId", "=", session.id).executeTakeFirst(),
      ratingStats([session.id]),
      db
        .selectFrom("reviews")
        .innerJoin("users as r", "r.id", "reviews.reviewerId")
        .leftJoin("businessProfiles as bp", "bp.userId", "reviews.reviewerId")
        .select([
          "reviews.id",
          "reviews.ratingStars",
          "reviews.feedbackText",
          "reviews.createdAt",
          "r.displayName",
          "bp.companyName",
        ])
        .where("reviews.revieweeId", "=", session.id)
        .orderBy("reviews.createdAt", "desc")
        .limit(5)
        .execute(),
      db
        .selectFrom("shifts")
        .select(({ fn }) => fn.countAll<number>().as("count"))
        .where(isWorker ? "workerId" : "postedBy", "=", session.id)
        .where("status", "=", "paid")
        .executeTakeFirstOrThrow(),
      isWorker
        ? db
            .selectFrom("workerLicenses")
            .select(["id", "licenseType", "licenseNumber", "licenseState", "expiresOn", "status", "reviewNote"])
            .where("userId", "=", session.id)
            .orderBy("licenseType")
            .execute()
        : Promise.resolve([]),
    ]);

    let businessOut: OutputType["business"] = null;
    if (business) {
      const { paymentMethodToken, stripeCustomerId: _hidden, ...rest } = business;
      businessOut = { ...rest, hasPaymentMethod: !!paymentMethodToken };
    }
    let workerOut: OutputType["worker"] = null;
    if (worker) {
      const { payoutAccountId: _hidden, ...rest } = worker;
      workerOut = rest;
    }

    return {
      user,
      business: businessOut,
      worker: workerOut,
      rating: stats.get(session.id) ?? { average: 0, count: 0 },
      recentReviews: recentReviews.map((r) => ({
        id: r.id,
        ratingStars: r.ratingStars,
        feedbackText: r.feedbackText,
        createdAt: r.createdAt,
        reviewerName: r.companyName ?? r.displayName,
      })),
      gigsCompleted: Number(gigs.count),
      licenses: licenses as WorkerLicenseView[],
    } satisfies OutputType;
  });
}