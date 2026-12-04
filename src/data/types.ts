// Domain types for Cavite Tourism Passport

import type { SocialPlatform } from "@/lib/constants";

// User and authentication
export interface User {
  id: string;
  email: string;
  firstName: string; // Given name(s), e.g. "Juan" or "Maria Clara"
  lastName: string; // Surname, e.g. "Dela Cruz" (use getFullName() to display both)
  address: string;
  passportId: string; // Format: CVT-YYYY-NNNNNN
  points: number;
  createdAt: Date;
  hasClaimedThisPeriod?: boolean; // User has claimed a reward this promo period
  claimedRewardId?: string; // ID of the reward claimed (if hasClaimedThisPeriod is true)
  /**
   * The login has a password (from the database, not guessed from how the
   * user signed up): false for accounts made with Google until they set one
   */
  hasPassword?: boolean;
  /** Has used "Continue with Google" (a Google identity is linked) */
  hasGoogleSignIn?: boolean;
  /**
   * Settings → Personal details: the name and the address can each change once
   * every `detailsChangeCooldownDays`. When each can change again (null = it
   * never changed; may be in the past).
   */
  nameLockedUntil?: Date | null;
  addressLockedUntil?: Date | null;
  detailsChangeCooldownDays?: number;
}

/** How the user proves it's them before their account is deleted */
export type DeleteAccountConfirmation =
  | { password: string }
  | { google: { idToken: string; nonce: string } };

/** Which flow an emailed 6-digit code belongs to */
export type VerificationPurpose = 'signup' | 'reset';

// Account management (Settings → Account)

/**
 * The only profile fields a user can change themselves. Send only what
 * changed (the first and last name together): each has its own change limit.
 */
export type ProfileUpdate = Partial<Pick<User, 'firstName' | 'lastName' | 'address'>>;

/** How the user proves it's them before changing their password */
export type PasswordChangeProof =
  | { currentPassword: string }
  | { code: string }; // One-time code emailed by sendReauthenticationCode()

/** What deleting the account would remove, shown before the user confirms */
export interface AccountDeletionSummary {
  passportId: string;
  stampCount: number;
  points: number;
  pendingStampRequests: number;
  hasActiveVoucher: boolean; // An unexpired reward claim code
}

// Category taxonomy
export type Category =
  | "Dining"
  | "Staycation"
  | "Adventure"
  | "Heritage"
  | "Festival";

// Points a stamp in each category is worth. They come from the database
// (categories.points), which awards them and where the Tourism Office can
// change them in the admin panel, so the app has no built-in copy.
export type CategoryPoints = Record<Category, number>;

// Settings the Tourism Office changes in the admin panel (app_settings).
// The app reads them (getAppSettings, useAppSettings) and uses its built-in
// copy (DEFAULT_APP_SETTINGS in src/lib/constants.ts) for one that's missing
// or was never set, e.g. offline on first launch.
export type SocialOffice = "CAVITE_TOURISM" | "BIYAHENG_SOUTH" | "DOT_4A" | "DILG_4A";

/** An office's accounts: only the platforms it has; null = link not found yet ("coming soon") */
export type OfficeSocials = Partial<Record<SocialPlatform, string | null>>;

export interface AppSettings {
  /** Where rewards are claimed (redemption_location) */
  redemptionLocation: string;
  /** How long a claim code stays valid (claim_code_expiry_minutes) */
  claimCodeExpiryMinutes: number;
  /** Points needed before any reward can be claimed (reward_min_points) */
  minRewardPoints: number;
  /** The usual scan distance in meters (geofence_radius_m); a site or festival may set its own */
  scanDistanceM: number;
  /** The helpdesk's address (helpdesk_email); null when the office has none */
  helpdeskEmail: string | null;
  /** Each office's social accounts (social_links); an office with none is left out */
  socialLinks: Record<SocialOffice, OfficeSocials>;
}

// Site/destination
export interface Site {
  id: string;
  name: string;
  category: Category;
  points: number; // What its stamp is worth: its category's points
  municipality: string;
  address: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  operatingHours?: string;
  imageUrl?: string; // Cover photo; cards fall back to a placeholder when absent
  imageUrls?: string[]; // Every photo in the admin panel's order, cover first (the detail screen's gallery)
}

// Collected stamp
export interface Stamp {
  id: string;
  userId: string;
  /** Site ID, or `event:<id>` for a festival stamp (so it never matches a site) */
  siteId: string;
  siteName: string; // Site name, or the festival's title
  siteCategory: Category;
  municipality: string;
  pointsEarned: number;
  collectedAt: Date; // Date + time of scan
}

// Itinerary/tour
export interface Itinerary {
  id: string;
  title: string;
  type: "Day Tour" | "Overnight Tour";
  description?: string;
  duration?: string; // e.g., "8 hours", "2 days"
  siteIds: string[]; // Ordered list of site IDs
  imageUrl?: string; // Cover photo; cards fall back to a placeholder when absent
}

// Event/festival
export type EventCategory = 'Festival' | 'Cultural';

export interface Event {
  id: string;
  title: string;
  startDate: string; // ISO format
  endDate?: string; // ISO format, for multi-day events
  time: string; // e.g., "8:00 AM – 9:00 PM PST"
  venue: string; // Venue name (short)
  municipality: string;
  address: string; // Full address
  latitude: number | null;
  longitude: number | null;
  description: string;
  category: EventCategory;
  imageUrl?: string; // Cover photo; cards fall back to a placeholder when absent
  imageUrls?: string[]; // Every photo in the admin panel's order, cover first (the detail screen's gallery)
  festivalStamp?: {
    // Only for festivals offering stamps
    pointsBonus: number;
    available: boolean;
  };
}

// Expressway info
export interface Expressway {
  id: string;
  name: string;
  locationSpan: string; // Endpoints, e.g., "Parañaque – Kawit"
  length?: string; // e.g., "45 km"
  description: string;
  /** The expressway's line on the About Cavite map; missing = no line drawn */
  route?: ExpresswayRoute;
}

/** GeoJSON geometry, [longitude, latitude] pairs */
export type ExpresswayRoute = GeoJSON.LineString | GeoJSON.MultiLineString;

// About Cavite content
export interface AboutCaviteSection {
  heading: string;
  content: string;
}

export interface AboutCaviteContent {
  sections: AboutCaviteSection[];
}

// Map pin (stub for future map implementation)
export interface MapPin {
  id: string;
  category: 'partner' | 'heritage' | 'signature-food';
  latitude: number;
  longitude: number;
  label: string;
}

// Reward
export interface Reward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  imageUrl?: string; // Photo; cards fall back to a placeholder when absent
  available: boolean; // Overall availability
  limited: boolean; // Has participant limit
  remainingClaims?: number; // Only if limited
  claimedByUser?: boolean; // User has already claimed this reward
  claimedAt?: Date; // When the user claimed it
}

// Reward eligibility status
export interface RewardEligibility {
  eligible: boolean;
  hasEnoughPoints: boolean;
  currentPoints: number;
  pointsNeeded: number;
  hasAllCategories: boolean;
  missingCategories: Category[];
}

/**
 * A claim code for a reward: 6 digits the user reads out at the desk, where
 * an admin grants or denies it in the admin dashboard
 */
export interface ActiveClaim {
  claimId: string;
  code: string; // e.g. "042917" (shown as two groups of digit tiles: ClaimCodeDigits)
  rewardId: string;
  createdAt: Date;
  expiresAt: Date;
}

/** The user's one live claim code (any reward), with the reward's name for the Rewards hub */
export interface LivePass extends ActiveClaim {
  rewardTitle: string;
}

/**
 * An admin denied the user's latest claim. Shown on that reward's screen
 * until the user gets another code, and on the Rewards hub until it's seen.
 */
export interface ClaimDenial {
  claimId: string;
  rewardId: string;
  rewardTitle: string;
  reason: string;
  deniedAt: Date;
}

/** Result of generating a claim code; the server checks every reward rule again */
export type GenerateClaimResult =
  | { success: true; claim: ActiveClaim }
  | {
      success: false;
      reason:
        | "noActivePeriod"
        | "rewardNotFound"
        | "alreadyClaimedThisPeriod"
        | "soldOut"
        | "missingCategories"
        | "notEnoughPoints";
    };

// Promo period
export interface PromoPeriod {
  startDate: Date;
  endDate: Date;
  active: boolean;
}

// Settings
export interface Settings {
  pushNotificationsEnabled: boolean;
}

// FAQ
export interface FAQ {
  id: string;
  question: string;
  answer: string;
  icon?: string; // Optional Ionicons icon name
}

/** The site or festival a scanned QR code belongs to */
export interface StampTarget {
  name: string;
  municipality: string;
}

// Stamp collection result (discriminated union)
export type CollectStampResult =
  | { success: true; stamp: Stamp }
  | { success: false; reason: "invalid" }
  // A site's station screen code from an earlier 2-minute window (e.g. a photo of the screen)
  | { success: false; reason: "expired"; target?: StampTarget }
  | { success: false; reason: "alreadyScanned"; existingStamp: Stamp }
  | { success: false; reason: "locationFailed"; target?: StampTarget }
  // No promo period is running, so no stamps can be collected
  | { success: false; reason: "noActivePeriod" }
  // A festival code scanned outside the festival's dates ('YYYY-MM-DD')
  | { success: false; reason: "eventNotActive"; target?: StampTarget; startDate: string; endDate?: string }
  | { success: false; reason: "offline" };

// Stamp request: a physical passport stamp sent for admin review so it can be
// added to the digital passport (for sites without a QR station on-site, or
// when it was unavailable)
export type StampRequestStatus = "pending" | "approved" | "rejected";

export interface StampRequest {
  id: string;
  userId: string;
  siteId: string;
  siteName: string;
  siteCategory: Category;
  municipality: string;
  visitedOn: string; // 'YYYY-MM-DD' (date only, so the cache deserializer keeps it a string)
  photoUri?: string; // Signed URL of the stamp photo; expires, and is undefined if it couldn't be signed
  photoPath: string; // Storage path of the photo; stable, so it's the image cache key
  note?: string;
  status: StampRequestStatus;
  rejectionReason?: string;
  stampId?: string; // Stamp created on approval
  createdAt: Date;
  reviewedAt?: Date;
  resultSeenAt?: Date; // When the user saw the approval/rejection (drives the reveal, banner and tab dot)
}

export interface SubmitStampRequestInput {
  siteId: string;
  visitedOn: string;
  photoUri: string; // Local URI from the image picker; uploaded on submit
  note?: string;
}

export type SubmitStampRequestResult =
  | { success: true; requestId: string }
  | {
      success: false;
      reason: "alreadyStamped" | "alreadyPending" | "invalidDate" | "siteNotFound";
    };

// API response wrapper
export interface ApiResponse<T> {
  data: T;
  error?: string;
}
