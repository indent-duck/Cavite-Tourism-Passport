import { useQuery } from '@tanstack/react-query';
import { getAppSettings } from '@/data/api';
import type { AppSettings } from '@/data/types';
import { DEFAULT_APP_SETTINGS } from '@/lib/constants';

/**
 * The settings the Tourism Office changes in the admin panel (redemption
 * location, claim code minutes, minimum points, scan distance, helpdesk
 * email, social links).
 *
 * Never waits: until they load, or if they can't be read, each one is its
 * built-in copy (DEFAULT_APP_SETTINGS). Refetched hourly like the catalog;
 * the Rewards list's pull-to-refresh reloads them sooner.
 */
export function useAppSettings(): AppSettings {
  const { data } = useQuery<AppSettings, Error>({
    queryKey: ['appSettings'],
    queryFn: getAppSettings,
    staleTime: 1000 * 60 * 60, // 1 hour, like the catalog
  });
  return data ?? DEFAULT_APP_SETTINGS;
}
