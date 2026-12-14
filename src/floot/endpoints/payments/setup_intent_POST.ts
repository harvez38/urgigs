import { ApiError } from "../../helpers/ApiError";
import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { stripeClient } from "../../helpers/stripeClient";
import { stripeConfig } from "../../helpers/stripeConfig";
import { schema, OutputType } from "./setup_intent_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business");
    await readInput(request, schema);
    if (!stripeConfig().enabled) throw new ApiError(409, "Payments are in demo mode right now.");
    const stripe = stripeClient();

    const business = await db
      .selectFrom("businessProfiles")
      .select(["id", "companyName", "stripeCustomerId"])
      .where("userId", "=", user.id)
      .executeTakeFirstOrThrow();

    let customerId = business.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create(
        {
          email: user.email,
          name: business.companyName,
          metadata: { business_profile_id: String(business.id), user_id: String(user.id) },
        },
        { idempotencyKey: `business-${business.id}-customer` }
      );
      customerId = customer.id;
      await db.updateTable("businessProfiles").set({ stripeCustomerId: customerId }).where("id", "=", business.id).execute();
    }

    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      usage: "off_session",
      payment_method_types: ["card"],
    });
    return { clientSecret: setupIntent.client_secret! } satisfies OutputType;
  });
}