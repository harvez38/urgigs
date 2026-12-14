import Stripe from "stripe";
import { stripeConfig } from "./stripeConfig";

let client: Stripe | null = null;

/** Server-side Stripe client for the UrGigs platform account. Only call when stripeConfig().enabled. */
export function stripeClient(): Stripe {
  const config = stripeConfig();
  if (!config.enabled) throw new Error("Stripe isn't connected; the app is in demo mode.");
  client ??= new Stripe(config.secretKey);
  return client;
}