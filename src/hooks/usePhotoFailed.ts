import { useState, useSyncExternalStore } from 'react';

// A photo that fails to load (missing file, no signal, a download that timed
// out) shows its screen's placeholder instead of a blank space until it's
// retried: pulling to refresh retries every failed photo, and opening a
// screen again retries its own (each Image tries afresh when it mounts).

// Bumped by retryFailedPhotos(); a failure only counts in the round it happened
let retryRound = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getRetryRound() {
  return retryRound;
}

/** Load every photo that failed again (pull-to-refresh calls this) */
export function retryFailedPhotos() {
  retryRound += 1;
  for (const listener of listeners) listener();
}

/**
 * Whether the photo at `uri` failed to load, and the `onError` to give its
 * expo-image Image. Render the placeholder instead of the Image while
 * `failed`: the Image mounts, and downloads, again once the photos are
 * retried or `uri` changes.
 */
export function usePhotoFailed(uri: string | undefined) {
  const round = useSyncExternalStore(subscribe, getRetryRound);
  const [failure, setFailure] = useState<{ uri: string | undefined; round: number } | null>(null);

  return {
    failed: failure !== null && failure.uri === uri && failure.round === round,
    onError: () => setFailure({ uri, round }),
  };
}
