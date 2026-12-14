// Optional credential: the env vars only exist once the owner connects UrGigs' Stripe keys.
const env = process.env as unknown as Record<string, string | undefined>;

export type StripeConfig =
  | { enabled: true; mode: "test" | "live"; secretKey: string; publishableKey: string }
  | { enabled: false; mode: "demo" };

/**
 * Real Stripe is used only when a matching secret + publishable key pair is connected under the
 * URGIGS_ names (same mode, correct prefixes). Anything else — missing, mistyped or mismatched
 * keys — keeps the app in demo mode, where payments are simulated.
 */
export function stripeConfig(): StripeConfig {
  const secretKey = env.URGIGS_STRIPE_SECRET_KEY?.trim();
  const publishableKey = env.URGIGS_STRIPE_PUBLISHABLE_KEY?.trim();
  const secretMode = secretKey?.match(/^(?:sk|rk)_(test|live)_/)?.[1];
  const publishableMode = publishableKey?.match(/^pk_(test|live)_/)?.[1];
  if (!secretKey || !publishableKey || !secretMode || secretMode !== publishableMode) {
    return { enabled: false, mode: "demo" };
  }
  return { enabled: true, mode: secretMode as "test" | "live", secretKey, publishableKey };
}