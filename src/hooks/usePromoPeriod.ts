import { getPromoPeriod } from '@/data/api';
import type { PromoPeriod } from '@/data/types';
import { useQuery } from '@tanstack/react-query';

/**
 * Hook for fetching promo period data
 * 
 * Wraps getPromoPeriod API call with React Query for caching and state management.
 * 
 * Always fetches fresh data to ensure the app reflects the current promo period
 * status (active/inactive) immediately when admins make changes in the admin panel.
 * The data is tiny (3 fields) so the network cost is negligible.
 * 
 * Validates: Requirements 1.2.9 (Data Hooks)
 */
export function usePromoPeriod() {
  return useQuery<PromoPeriod, Error>({
    queryKey: ['promoPeriod'],
    queryFn: getPromoPeriod,
    staleTime: 0,                    // Always fetch fresh data
    gcTime: 0,                       // Don't cache between mounts
    refetchOnMount: true,            // Refetch when any component mounts
    refetchOnWindowFocus: true,      // Refetch when app comes to foreground
  });
}
