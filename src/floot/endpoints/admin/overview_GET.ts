import { db } from "../../helpers/db";
import { ratingStats } from "../../helpers/ratingStats";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { shiftPay } from "../../helpers/shiftPay";
import { shiftViewQuery } from "../../helpers/shiftViewQuery";
import { stripeConfig } from "../../helpers/stripeConfig";
import { LicenseType } from "../../helpers/licenses";
import { OutputType } from "./overview_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");

    const [users, transactionRows, disputeRows, pendingRows, shiftCount, payReviews, licenseRows, allShifts] = await Promise.all([
      db
        .selectFrom("users")
        .leftJoin("workerProfiles as wp", "wp.userId", "users.id")
        .leftJoin("businessProfiles as bp", "bp.userId", "users.id")
        .select([
          "users.id",
          "users.displayName",
          "users.email",
          "users.accountType",
          "users.createdAt",
          "wp.isVerified",
          "wp.backgroundCheckStatus",
          "bp.freeShifts",
        ])
        .where("users.role", "!=", "admin")
        .where((eb) => eb.or([eb("users.accountType", "is", null), eb("users.accountType", "!=", "admin")]))
        .orderBy("users.createdAt", "desc")
        .limit(500)
        .execute(),
      shiftViewQuery()
        .where("shifts.status", "in", ["completed", "paid"])
        .orderBy("shifts.endTime", "desc")
        .limit(500)
        .execute(),
      shiftViewQuery()
        .leftJoin("users as d", "d.id", "shifts.disputedBy")
        .select(["shifts.disputeReason", "d.displayName as disputedByName"])
        .where("shifts.status", "=", "disputed")
        .orderBy("shifts.updatedAt", "desc")
        .execute(),
      db
        .selectFrom("workerProfiles as wp")
        .innerJoin("users as u", "u.id", "wp.userId")
        .select(["wp.userId", "u.displayName as name", "u.email", "wp.experienceYears", "wp.skillsTags"])
        .where("wp.backgroundCheckStatus", "=", "pending")
        .orderBy("wp.createdAt", "asc")
        .execute(),
      db.selectFrom("shifts").select(({ fn }) => fn.countAll<number>().as("count")).executeTakeFirstOrThrow(),
      shiftViewQuery()
        .where("shifts.payReviewStatus", "=", "open")
        .orderBy("shifts.updatedAt", "asc")
        .execute(),
      db
        .selectFrom("workerLicenses as l")
        .innerJoin("users as u", "u.id", "l.userId")
        .select([
          "l.id",
          "l.userId",
          "u.displayName as name",
          "u.email",
          "l.licenseType",
          "l.licenseNumber",
          "l.licenseState",
          "l.expiresOn",
          "l.createdAt",
        ])
        .where("l.status", "=", "pending")
        .orderBy("l.createdAt", "asc")
        .execute(),
      shiftViewQuery().orderBy("shifts.startTime", "desc").orderBy("shifts.id", "desc").limit(500).execute(),
    ]);

    const transactions = transactionRows.map((s) => {
      const { gross, fee } = shiftPay(s);
      return { ...s, gross, fee };
    });
    const stats = await ratingStats(pendingRows.map((p) => p.userId));

    const stripeMode = stripeConfig().mode;

    return {
      stripeMode,
      stats: {
        totalVolume: transactions.reduce((acc, t) => acc + t.gross, 0),
        totalFees: transactions.reduce((acc, t) => acc + t.fee, 0),
        totalShifts: Number(shiftCount.count),
        disputedShifts: disputeRows.length,
        pendingChecks: pendingRows.length,
        pendingLicenses: licenseRows.length,
      },
      users,
      transactions,
      disputes: disputeRows,
      payReviews,
      pendingLicenses: licenseRows.map((l) => ({ ...l, licenseType: l.licenseType as LicenseType })),
      allShifts,
      pendingChecks: pendingRows.map((p) => ({ ...p, rating: stats.get(p.userId)?.average ?? 0 })),
    } satisfies OutputType;
  });
}