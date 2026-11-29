import type { AppSettings, OfficeSocials, SocialOffice } from '@/data/types';
import { DEFAULT_APP_SETTINGS, type SocialPlatform } from '@/lib/constants';

// Reading app_settings rows, as the admin panel saves them, into the app's
// settings. Each setting the table doesn't have, or that isn't a usable
// value, keeps its built-in copy (DEFAULT_APP_SETTINGS).

// social_links keys, as the admin panel saves them
const SOCIAL_OFFICE_BY_KEY: Record<string, SocialOffice> = {
  cavite_tourism: 'CAVITE_TOURISM',
  biyaheng_south: 'BIYAHENG_SOUTH',
  dot_4a: 'DOT_4A',
  dilg_4a: 'DILG_4A',
};
const SOCIAL_PLATFORM_KEYS: SocialPlatform[] = ['facebook', 'instagram', 'tiktok'];

const positiveWhole = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;

const filledText = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

/**
 * An office's links as the panel saves them: { facebook?, instagram?,
 * tiktok? } with only the platforms it has (an empty object: none). null
 * when the office was never set, so its built-in links are used.
 */
function toOfficeSocials(value: unknown): OfficeSocials | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const socials: OfficeSocials = {};
  for (const platform of SOCIAL_PLATFORM_KEYS) {
    const url = (value as Record<string, unknown>)[platform];
    if (typeof url === 'string' && url.startsWith('https://')) socials[platform] = url;
  }
  return socials;
}

/**
 * The app's settings from app_settings rows. An empty helpdesk email is how
 * the panel saves "none"; a null one (or a null office in social_links) was
 * never set, so it keeps the built-in copy.
 */
export function parseAppSettings(rows: { key: string; value: unknown }[]): AppSettings {
  const value = new Map(rows.map((row) => [row.key, row.value]));
  const fallback = DEFAULT_APP_SETTINGS;

  const email = value.get('helpdesk_email');
  const helpdeskEmail =
    typeof email === 'string'
      ? email.trim() === ''
        ? null // Cleared in the panel: no helpdesk email
        : email.includes('@')
          ? email.trim()
          : fallback.helpdeskEmail
      : fallback.helpdeskEmail; // Never set (null) or missing

  const savedLinks = value.get('social_links');
  const socialLinks = { ...fallback.socialLinks };
  if (typeof savedLinks === 'object' && savedLinks !== null) {
    for (const [key, office] of Object.entries(SOCIAL_OFFICE_BY_KEY)) {
      const socials = toOfficeSocials((savedLinks as Record<string, unknown>)[key]);
      if (socials) socialLinks[office] = socials;
    }
  }

  return {
    redemptionLocation:
      filledText(value.get('redemption_location')) ?? fallback.redemptionLocation,
    claimCodeExpiryMinutes:
      positiveWhole(value.get('claim_code_expiry_minutes')) ?? fallback.claimCodeExpiryMinutes,
    minRewardPoints: positiveWhole(value.get('reward_min_points')) ?? fallback.minRewardPoints,
    scanDistanceM: positiveWhole(value.get('geofence_radius_m')) ?? fallback.scanDistanceM,
    helpdeskEmail,
    socialLinks,
  };
}
