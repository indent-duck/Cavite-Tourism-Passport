import type { CollectStampResult } from '@/data/types';
import type { ScanCoords } from '@/hooks/useScanLocation';

export type VerifyScanOutcome =
  | { kind: 'result'; result: CollectStampResult }
  /** Location was switched off without the app noticing: the "Turn on location" screen takes over */
  | { kind: 'locationOff' };

/**
 * Check a scanned code, without making the traveler wait for GPS when the
 * answer doesn't need it.
 *
 * With a recent fix, the code and the fix are sent together (one request).
 * Without one, the code is sent at once without a location while the fix is
 * read. The database checks everything but the distance first (an old
 * station code, an invalid code, already scanned, a festival that isn't on,
 * no season), so those come back right away. Only when it answers
 * locationFailed (the code is good, the location is missing) does the scan
 * wait for the fix (up to 10 seconds) and send it again. A request without a
 * location can never add a stamp.
 */
export async function verifyScan({
  payload,
  recentCoords,
  readCoords,
  isLocationOn,
  collect,
}: {
  payload: string;
  /** A fix recent enough to verify with, or null */
  recentCoords: ScanCoords | null;
  /** Waits for a fix; null when there's none in time */
  readCoords: () => Promise<ScanCoords | null>;
  /** Whether the device's location setting is on (checked again) */
  isLocationOn: () => Promise<boolean>;
  collect: (payload: string, coords: ScanCoords | null) => Promise<CollectStampResult>;
}): Promise<VerifyScanOutcome> {
  if (recentCoords) {
    return { kind: 'result', result: await collect(payload, recentCoords) };
  }

  const coordsPromise = readCoords();
  let early: CollectStampResult | null = null;
  try {
    early = await collect(payload, null);
  } catch {
    // e.g. offline: the check with the location below says so
  }
  if (early && !(early.success === false && early.reason === 'locationFailed')) {
    return { kind: 'result', result: early };
  }

  const coords = await coordsPromise;
  if (!coords) {
    if (!(await isLocationOn())) return { kind: 'locationOff' };
    // Still no fix: the answer without a location stands
    if (early) return { kind: 'result', result: early };
  }
  return { kind: 'result', result: await collect(payload, coords) };
}
