import { db } from "../../helpers/db";
import { ApiError } from "../../helpers/ApiError";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { simulatedId } from "../../helpers/simulatedId";
import { stripeClient } from "../../helpers/stripeClient";
import { stripeConfig } from "../../helpers/stripeConfig";
import { schema, OutputType } from "./save_card_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business");
    const input = await readInput(request, schema);
    const business = await db
      .selectFrom("businessProfiles")
      .select(["id", "stripeCustomerId"])
      .where("userId", "=", user.id)
      .executeTakeFirstOrThrow();

    if (!stripeConfig().enabled) {
      if (!("demoLastFour" in input)) throw new ApiError(409, "Payments are in demo mode right now.");
      await db
        .updateTable("businessProfiles")
        .set({ paymentMethodToken: simulatedId("pm"), paymentLastFour: input.demoLastFour, paymentBrand: "card" })
        .where("id", "=", business.id)
        .execute();
      return { lastFour: input.demoLastFour, brand: "card" } satisfies OutputType;
    }
    if (!("setupIntentId" in input)) throw new ApiError(400, "Please add your card with the secure card form.");

    const stripe = stripeClient();
    const setupIntent = await stripe.setupIntents.retrieve(input.setupIntentId, { expand: ["payment_method"] });
    // Only accept SetupIntents that belong to this employer's Stripe customer
    if (!business.stripeCustomerId || setupIntent.customer !== business.stripeCustomerId) {
      throw new ApiError(403, "That card setup doesn't belong to your account.");
    }
    if (setupIntent.status !== "succeeded" || !setupIntent.payment_method || typeof setupIntent.payment_method === "string") {
      throw new ApiError(409, "The card wasn't confirmed. Please try again.");
    }

    const pm = setupIntent.payment_method;
    await stripe.customers.update(business.stripeCustomerId, {
      invoice_settings: { default_payment_method: pm.id },
    });
    const lastFour = pm.card?.last4 ?? "????";
    const brand = pm.card?.brand ?? "card";
    await db
      .updateTable("businessProfiles")
      .set({ paymentMethodToken: pm.id, paymentLastFour: lastFour, paymentBrand: brand })
      .where("id", "=", business.id)
      .execute();
    return { lastFour, brand } satisfies OutputType;
  });
}