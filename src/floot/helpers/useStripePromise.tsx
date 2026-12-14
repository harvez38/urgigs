import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { loadStripe, Stripe } from "@stripe/stripe-js";
import { getPaymentsConfig } from "../endpoints/payments/config_GET.schema";

const cache = new Map<string, Promise<Stripe | null>>();

/**
 * Payment mode for the UI. `demo` is true when no Stripe keys are connected (payments simulated);
 * otherwise `stripe` loads Stripe.js with the platform's publishable key.
 */
export function useStripePromise() {
  const config = useQuery({ queryKey: ["payments", "config"], queryFn: () => getPaymentsConfig(), staleTime: Infinity });
  const key = config.data?.publishableKey ?? null;
  const stripe = useMemo(() => {
    if (!key) return null;
    if (!cache.has(key)) cache.set(key, loadStripe(key));
    return cache.get(key)!;
  }, [key]);
  return {
    stripe,
    demo: config.data?.mode === "demo",
    error: config.error,
    isLoading: config.isFetching && !config.data,
  };
}