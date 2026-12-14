import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "./toast";
import { getEmployerShifts } from "../endpoints/shifts/employer_GET.schema";
import { getOpenShifts } from "../endpoints/shifts/open_GET.schema";
import { getMyShifts } from "../endpoints/shifts/mine_GET.schema";
import { getWorkerEarnings } from "../endpoints/worker/earnings_GET.schema";
import { getPendingReviews } from "../endpoints/reviews/pending_GET.schema";
import { getMyProfile } from "../endpoints/profile/me_GET.schema";
import { getDiscoverWorkers } from "../endpoints/workers/discover_GET.schema";
import { getNotifications } from "../endpoints/notifications/list_GET.schema";
import { getAdminOverview } from "../endpoints/admin/overview_GET.schema";
import { getInstantPay } from "../endpoints/payments/instant_GET.schema";
import { getCategories } from "../endpoints/settings/categories_GET.schema";
import { getVisitors } from "../endpoints/admin/visitors_GET.schema";

// React Query hooks for every UrGigs read. Keys share a first segment per area so
// mutations can refresh everything that might have changed.
const keep = <T,>(previous: T | undefined) => previous;

export const useEmployerShifts = () =>
  useQuery({ queryKey: ["shifts", "employer"], queryFn: () => getEmployerShifts(), placeholderData: keep });

export const useOpenShifts = () =>
  useQuery({ queryKey: ["shifts", "open"], queryFn: () => getOpenShifts(), placeholderData: keep });

export const useMyShifts = () =>
  useQuery({ queryKey: ["shifts", "mine"], queryFn: () => getMyShifts(), placeholderData: keep });

export const useWorkerEarnings = () =>
  useQuery({ queryKey: ["earnings"], queryFn: () => getWorkerEarnings(), placeholderData: keep });

export const useInstantPay = () =>
  useQuery({ queryKey: ["earnings", "instant"], queryFn: () => getInstantPay(), placeholderData: keep });

export const usePendingReviews = () =>
  useQuery({ queryKey: ["reviews", "pending"], queryFn: () => getPendingReviews(), placeholderData: keep });

export const useMyProfile = () =>
  useQuery({ queryKey: ["profile", "me"], queryFn: () => getMyProfile(), placeholderData: keep });

export const useDiscoverWorkers = () =>
  useQuery({ queryKey: ["workers", "discover"], queryFn: () => getDiscoverWorkers(), placeholderData: keep });

export const useNotifications = () =>
  useQuery({ queryKey: ["notifications"], queryFn: () => getNotifications(), placeholderData: keep });

export const useAdminOverview = () =>
  useQuery({ queryKey: ["admin", "overview"], queryFn: () => getAdminOverview(), placeholderData: keep });

/** Shift categories and whether each is switched on (public). */
export const useCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: () => getCategories(), placeholderData: keep });

/** Admin: site visitor stats for the last `days` days. */
export const useVisitors = (days: number) =>
  useQuery({ queryKey: ["admin", "visitors", days], queryFn: () => getVisitors({ days }), placeholderData: keep });

/**
 * A write to the backend. On success it shows `success` (if given) and refetches all app data
 * except the auth session; on failure it shows the server's error message.
 */
export function useAppMutation<I, O>(
  mutationFn: (input: I) => Promise<O>,
  success?: string | ((output: O) => string)
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (output) => {
      if (success) toast.success(typeof success === "function" ? success(output) : success);
      return queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "auth" });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    },
  });
}