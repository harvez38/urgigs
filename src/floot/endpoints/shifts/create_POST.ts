import { randomUUID } from "crypto";
import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { notifyUsers } from "../../helpers/notifyUsers";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { stripeConfig } from "../../helpers/stripeConfig";
import { isCategoryEnabled } from "../../helpers/categories";
import { PLATFORM_FEE_MIN, PLATFORM_FEE_RATE } from "../../helpers/shiftPay";
import { schema, OutputType } from "./create_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business");
    const input = await readInput(request, schema);
    if (!(await isCategoryEnabled(input.category))) {
      throw new ApiError(409, `The "${input.category}" category isn't available right now. Pick another category.`);
    }

    const business = await db
      .selectFrom("businessProfiles")
      .selectAll()
      .where("userId", "=", user.id)
      .executeTakeFirst();
    if (!business) throw new ApiError(400, "Set up your business profile first.");
    // The card is charged when the employer approves the completed shift (not needed in demo mode)
    if (stripeConfig().enabled && !business.paymentMethodToken) {
      throw new ApiError(409, "Add a payment method in your Profile before posting a shift.");
    }

    return db.transaction().execute(async (trx) => {
      // One row per spot, sharing a groupId, so each worker is tracked and paid on their own row
      const groupId = randomUUID();
      const row = {
        groupId,
        businessId: business.id,
        postedBy: user.id,
        title: input.title,
        description: input.description,
        category: input.category,
        hourlyRate: input.hourlyRate,
        startTime: input.startTime,
        endTime: input.endTime,
        requirements: input.requirements,
        location: business.address,
        city: business.city,
        state: business.state,
        slotsTotal: input.spots,
        // Lock in today's fee so a later price change never affects this shift
        feeRate: PLATFORM_FEE_RATE,
        feeMin: PLATFORM_FEE_MIN,
      };
      const inserted = await trx
        .insertInto("shifts")
        .values(Array.from({ length: input.spots }, () => row))
        .returning("id")
        .execute();
      const shift = inserted[0];

      const workers = await trx
        .selectFrom("users")
        .select("id")
        .where("accountType", "=", "worker")
        .execute();
      await notifyUsers(
        trx,
        workers.map((w) => w.id),
        `New Gig Alert: ${business.companyName} is looking for ${input.spots > 1 ? `${input.spots} workers` : "a worker"}: ${input.title}!`,
        `UrGigs Alert: A new ${input.title} shift paying $${input.hourlyRate}/hr is available! Open the app to claim it.`
      );

      return { shiftId: shift.id } satisfies OutputType;
    });
  });
}