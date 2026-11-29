import { useQuery } from '@tanstack/react-query';
import { getCategoryPoints } from '@/data/api';
import type { CategoryPoints } from '@/data/types';

/**
 * Hook for fetching the points a stamp in each category is worth
 *
 * For screens that show a category's points without a site, such as the
 * Rewards stamp slots. Sites and events already carry their own points.
 * Refetched as often as the sites, so the two agree after an admin changes
 * a category's points.
 *
 * @returns React Query result with the points per category
 */
export function useCategoryPoints() {
  return useQuery<CategoryPoints, Error>({
    queryKey: ['categoryPoints'],
    queryFn: getCategoryPoints,
    staleTime: 1000 * 60 * 60, // 1 hour, like the sites
  });
}
