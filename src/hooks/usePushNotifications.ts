import { registerPushToken } from '@/data/api';
import { useOnAppFocus } from '@/hooks/useOnAppFocus';
import { useSettings } from '@/hooks/useSettings';
import { getPushToken, notificationRoute, notificationUrl } from '@/lib/push-notifications';
import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';

// How long to wait before each retry when saving the token fails (Expo or
// Supabase unreachable, or no signal). After the last, it waits for the user
// to come back to the app.
const RETRY_DELAYS_MS = [5_000, 30_000, 120_000];

/**
 * Push notifications for the signed-in part of the app (used by the tabs
 * layout, which stays mounted under every other signed-in screen):
 *
 * - While "Push notifications" is on in Settings, saves this phone's Expo
 *   push token to Supabase, asking for Android's permission the first time.
 *   Turning the setting off keeps the token; the server checks the setting
 *   before sending. The token is saved again if Expo/FCM replaces it.
 *   Expo's token service makes one attempt per call, so a failed save is
 *   retried a few times (RETRY_DELAYS_MS), then each time the user comes
 *   back to the app, until it succeeds.
 * - A tapped notification opens the screen in its `data.url`, both when it
 *   started the app and while the app is running.
 * - A stamp request result (sent when an admin reviews one) refreshes the
 *   requests as soon as it arrives in the open app, and again when tapped,
 *   so the screen it opens already shows the result.
 */
export function usePushNotifications() {
  const queryClient = useQueryClient();
  const { settings } = useSettings();
  const enabled = settings?.pushNotificationsEnabled ?? false;

  // Set while the setting is on: tries again if the token isn't saved yet
  const retryUnsaved = useRef<(() => void) | null>(null);
  useOnAppFocus(() => retryUnsaved.current?.());

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let saved = false;
    let saving = false;
    // Asked for while a save was running (e.g. the token changed): run once more after it
    let again = false;
    let failures = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const register = async (ask: boolean) => {
      if (saving) {
        again = true;
        return;
      }
      saving = true;
      clearTimeout(retryTimer);
      try {
        const token = await getPushToken({ ask });
        if (token && active) await registerPushToken(token);
        // Also when notifications aren't allowed: there's nothing to save
        saved = true;
        failures = 0;
      } catch (error) {
        console.warn('Saving the push token failed', error);
        const delay = RETRY_DELAYS_MS[failures];
        failures += 1;
        if (active && delay !== undefined) {
          retryTimer = setTimeout(() => register(false), delay);
        }
      } finally {
        saving = false;
      }
      if (again && active) {
        again = false;
        register(false);
      }
    };

    register(true);
    // Not while saving: coming back from the permission prompt counts as a return
    retryUnsaved.current = () => {
      if (!saved && !saving) register(false);
    };
    const subscription = Notifications.addPushTokenListener(() => {
      saved = false;
      register(false);
    });
    return () => {
      active = false;
      clearTimeout(retryTimer);
      retryUnsaved.current = null;
      subscription.remove();
    };
  }, [enabled]);

  useEffect(() => {
    let active = true;

    // A review result: fetch the requests again (useStampRequests then
    // refreshes the new stamp and points too)
    const refresh = (route: string | null) => {
      if (route?.startsWith('/stamp-requests')) {
        queryClient.invalidateQueries({ queryKey: ['stampRequests'] });
      }
    };

    const open = (response: Notifications.NotificationResponse) => {
      // Handled once: a later remount (e.g. after signing in again) mustn't reopen it
      Notifications.clearLastNotificationResponseAsync();
      const route = notificationRoute(response);
      refresh(route);
      if (route) router.push(route as Href);
    };

    // The notification that started the app, if any
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (active && response) open(response);
    });
    const tapped = Notifications.addNotificationResponseReceivedListener(open);
    const received = Notifications.addNotificationReceivedListener((notification) =>
      refresh(notificationUrl(notification)),
    );
    return () => {
      active = false;
      tapped.remove();
      received.remove();
    };
  }, [queryClient]);
}
